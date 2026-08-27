import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { Observable, of } from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';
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

  canActivate(): boolean {
    if(this.jwtAuth.isLoggedIn()){
      return true
    }
    this.router.navigate(['/user-login'])
    return false
  }
}
