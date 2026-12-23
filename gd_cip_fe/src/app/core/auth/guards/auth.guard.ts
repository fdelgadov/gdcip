import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Observable, of } from 'rxjs';
import { tap, switchMap, map, catchError } from 'rxjs/operators';
import { UsuarioService } from '../../../services/usuario.service';
import { GlobalService } from '../../../services/global.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): any {
    if (this.authService.getAccessToken())
      return true;

    return this.authService.refreshToken().pipe(
      map(token => {
        if (token) return true;
        return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
      }),
      catchError(() => {
        return of(this.router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }));
      }),
    )
  }

  private canActivateRole(route: ActivatedRouteSnapshot): boolean {
    const expectedRole = route.data['expectedRole'];
    if (!expectedRole) return true;

    const userRole = localStorage.getItem('userRole');
    if (userRole === expectedRole) return true;
  
    return false;
  }
}
