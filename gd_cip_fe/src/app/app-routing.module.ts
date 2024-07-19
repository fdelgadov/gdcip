import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginCipComponent } from './login-cip/login-cip.component';
import { CategoriaComponent } from './categoria/categoria.component';
import { CrearCampeonatoComponent } from './crear-campeonato/crear-campeonato.component';
import { UserLoginComponent } from './user-login/user-login.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { MisCampeonatosComponent } from './mis-campeonatos/mis-campeonatos.component';
import { Menu1Component } from './menu1/menu1.component';
import {CrCampCatComponent} from './cr-camp-cat/cr-camp-cat.component'
import { RegisterUserComponent } from './register-user/register-user.component';
import { OpcionesInfoCampeonatoComponent } from './opciones-info-campeonato/opciones-info-campeonato.component';
import { MenuCampeonatoComponent } from './menu-campeonato/menu-campeonato.component';
import { GestionJugadoresComponent } from './gestion-jugadores/gestion-jugadores.component';

const routes: Routes = [
  { path: 'categoria', component: CategoriaComponent},
  { path: 'crear-campeonato', component: CrearCampeonatoComponent},
  { path: 'login_cip', component: LoginCipComponent },
  { path: 'register-user', component: RegisterUserComponent},
  { path: 'user-login', component: UserLoginComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'home', component: MisCampeonatosComponent },// mis-campeonatos = home
  { path: 'menu1', component: Menu1Component},
  { path: 'cr-camp-cat', component: CrCampCatComponent},
  { path: 'opciones-info-campeonato', component: OpcionesInfoCampeonatoComponent },
  { path: 'menu-campeonato', component: MenuCampeonatoComponent },
  { path: 'gestion-jugadores', component: GestionJugadoresComponent },
  { path: '', redirectTo: '/user-login', pathMatch: 'full' }, // Ruta predeterminada
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
