import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginCipComponent } from './login-cip/login-cip.component';
import { CategoriaComponent } from './categoria/categoria.component';
import { CrearCampeonatoComponent } from './crear-campeonato/crear-campeonato.component';
import { UserLoginComponent } from './user-login/user-login.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { Menu1Component } from './menu1/menu1.component';
import { Menu2Component } from './menu2/menu2.component';
import { VistaPartidoComponent } from "./vista-partido/vista-partido.component";

const routes: Routes = [
  { path: 'categoria', component: CategoriaComponent},
  { path: 'crear-campeonato', component: CrearCampeonatoComponent},
  { path: 'login_cip', component: LoginCipComponent },
  { path: 'user-login', component: UserLoginComponent },
  { path: 'admin-login', component: AdminLoginComponent },
  { path: 'menu1', component: Menu1Component},
  { path: 'menu2', component: Menu2Component},
  { path: 'vista-partido', component: VistaPartidoComponent},
  { path: '', redirectTo: '/user-login', pathMatch: 'full' }, // Ruta predeterminada
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
