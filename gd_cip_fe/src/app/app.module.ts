import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginCipComponent } from './login-cip/login-cip.component';
import { HttpClientModule } from '@angular/common/http';
import { MatDialogModule } from '@angular/material/dialog'//ng add @angular/material
import { CommonModule } from '@angular/common';

import { CategoriaComponent } from './categoria/categoria.component';
import { CrearCampeonatoComponent } from './crear-campeonato/crear-campeonato.component';
import { UserLoginComponent } from './user-login/user-login.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { MisCampeonatosComponent } from './mis-campeonatos/mis-campeonatos.component';
import { OAuthModule } from 'angular-oauth2-oidc';
import { Menu1Component } from './menu1/menu1.component';

import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CrCampCatComponent } from './cr-camp-cat/cr-camp-cat.component';
import { RegisterUserComponent } from './register-user/register-user.component';
import { InicioMenu2Component } from './inicio-menu2/inicio-menu2.component';
import { MenuCampeonatoComponent } from './menu-campeonato/menu-campeonato.component';
import { ListaEquiposComponent } from './lista-equipos/lista-equipos.component';
import { AgregarEquipoComponent } from './agregar-equipo/agregar-equipo.component';
import { TablaPartidosComponent } from './tabla-partidos/tabla-partidos.component';
import { EditarResultadoComponent } from './editar-resultado/editar-resultado.component';
import { EditableBoxComponent } from './editable-box/editable-box.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginCipComponent,
    CategoriaComponent,
    CrearCampeonatoComponent,
    UserLoginComponent,
    AdminLoginComponent,
    MisCampeonatosComponent,
    Menu1Component,
    CrCampCatComponent,
    RegisterUserComponent,
    InicioMenu2Component,
    MenuCampeonatoComponent,
    ListaEquiposComponent,
    AgregarEquipoComponent,
    TablaPartidosComponent,
    EditarResultadoComponent,
    EditableBoxComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    OAuthModule.forRoot(),
    NoopAnimationsModule,
    FormsModule,
    MatDialogModule,
    BrowserAnimationsModule,
    CommonModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
