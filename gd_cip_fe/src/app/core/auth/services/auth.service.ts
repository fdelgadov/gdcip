import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from '../../../services/util/global.service';
import { BehaviorSubject, catchError, finalize, map, Observable, shareReplay, tap, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${this.gs.rootPath}/api/auth`;
  private accessToken: string | null = null;

  private loggedInSubject = new BehaviorSubject<boolean>(false);
  loggedIn$ = this.loggedInSubject.asObservable();

  private refresh$: Observable<string> | null = null;

  constructor(
    private http: HttpClient,
    private gs: GlobalService,
    private router: Router,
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

  refreshToken(): Observable<string> {
    if (!this.refresh$) {
      this.refresh$ = this.http.post<{ accessToken: string }>(
        `${this.apiUrl}/refresh`,
        {},
        { withCredentials: true }
      ).pipe(
        tap(res => { this.setAccessToken(res.accessToken) }),
        map(res => res.accessToken),
        catchError(err => {
          this.clearSession();
          this.router.navigate(['/login']);
          return throwError(() => err);
        }),
        finalize(() => {
          this.refresh$ = null;
        }),
        shareReplay({ bufferSize: 1, refCount: false })
      );
    }
    return this.refresh$;
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string): void {
    this.accessToken = token;
    this.loggedInSubject.next(true);
  }

  isLoggedIn(): boolean {
    return this.loggedInSubject.value;
  }

  logout(): void {
    this.http.post(
      `${this.apiUrl}/logout`,
      {},
      { withCredentials: true }
    ).pipe(
      finalize(() => {
        this.clearSession();
        this.router.navigate(['/login']);
      })
    ).subscribe();
  }

  clearSession(): void {
    this.accessToken = null;
    this.loggedInSubject.next(false);
  }
}
