import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from './global.service';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private accessToken: string | null = null;
  private loggedInSubject = new BehaviorSubject<boolean>(false);
  loggedIn$ = this.loggedInSubject.asObservable();

  private apiUrl = `${this.gs.rootPath}/api/auth`;

  constructor(
    private http: HttpClient,
    private gs: GlobalService
  ) {}

  login(cip: string, password: string): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(`${this.apiUrl}/login`, {
      username: cip,
      password: password
    }, { withCredentials: true }).pipe(
      tap(res => {
        this.accessToken = res.accessToken;
        this.loggedInSubject.next(true);
      })
    );
  }

  refreshToken(): Observable<{ accessToken: string }> {
    return this.http.post<{ accessToken: string }>(`${this.apiUrl}/refresh`, {}, { withCredentials: true }).pipe(
      tap(res => {
        this.accessToken = res.accessToken;
        this.loggedInSubject.next(true)
      })
    );
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  isLoggedIn(): boolean {
    return this.loggedInSubject.value;
  }

  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true}).subscribe();
    this.accessToken = null;
    this.loggedInSubject.next(false);
  }
}
