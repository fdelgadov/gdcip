import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserRoleServiceService {
  private apiUrl = 'http://localhost:8080/api/auth/me';
  
  private roleSubject = new BehaviorSubject<string>('USER');
  public role$ = this.roleSubject.asObservable();

  private isAdminSubject = new BehaviorSubject<boolean>(false);
  public isAdmin$ = this.isAdminSubject.asObservable();

  constructor(private http: HttpClient) {}

  loadCurrentProfile(): Observable<{ username: string; role: string }> {
    return this.http.get<{ username: string; role: string }>(this.apiUrl, {
      withCredentials: true
    }).pipe(
      tap(response => {
        const role = response.role || 'USER';
        this.roleSubject.next(role);
        this.isAdminSubject.next(role === 'ADMIN');
      })
    );
  }

  clearProfile(): void {
    this.roleSubject.next('USER');
    this.isAdminSubject.next(false);
    localStorage.removeItem('userRole');
  }
}
