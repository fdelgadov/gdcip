import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginCipComponent } from './login-cip/login-cip.component';
import { CategoriaComponent } from './categoria/categoria.component';
import { CrearCampeonatoComponent } from './crear-campeonato/crear-campeonato.component';

const routes: Routes = [
  { path: 'categoria', component: CategoriaComponent},
  { path: 'crear-campeonato', component: CrearCampeonatoComponent},
  { path: 'login_cip', component: LoginCipComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
