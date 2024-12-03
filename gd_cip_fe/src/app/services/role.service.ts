// src/app/services/user-role.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Auth0Service } from '../auth0.service';

@Injectable({
  providedIn: 'root'
})
export class UserRoleService {
  private userRoleSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);
  public userRole$: Observable<string | null> = this.userRoleSubject.asObservable();

  constructor(private auth0Service: Auth0Service) {}

  loadUserRole(): void {
    this.auth0Service.getCurrentUserRole().subscribe(
      role => {
        this.userRoleSubject.next(role);
      },
      error => {
        console.error('Error fetching user role:', error);
      }
    );
  }
}
