import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginCipComponent } from './login-cip/login-cip.component';
import { HttpClientModule } from '@angular/common/http';

import { CategoriaComponent } from './categoria/categoria.component';
import { CrearCampeonatoComponent } from './crear-campeonato/crear-campeonato.component';
import { UserLoginComponent } from './user-login/user-login.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { MisCampeonatosComponent } from './mis-campeonatos/mis-campeonatos.component';
import { OAuthModule } from 'angular-oauth2-oidc';

@NgModule({
  declarations: [
    AppComponent,
    LoginCipComponent,
    CategoriaComponent,
    CrearCampeonatoComponent,
    UserLoginComponent,
    AdminLoginComponent,
    MisCampeonatosComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    OAuthModule.forRoot()
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
