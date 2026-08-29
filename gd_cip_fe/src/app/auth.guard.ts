import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { Observable, of } from 'rxjs';
import { tap, switchMap, map, catchError } from 'rxjs/operators';
import { UsuarioService } from './services/usuario.service';
import { GlobalService } from './services/global.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private jwtAuth: AuthService,
    private router: Router,
  ) {}

  canActivate(): Observable<boolean> {
    if(this.jwtAuth.isLoggedIn()){
      return of(true)
    }

    return this.jwtAuth.refreshToken().pipe(
      map(() => true),
      catchError(() => {
        this.router.navigate(['/user-login'])
        return of(false)
      })
    )
  }
}
