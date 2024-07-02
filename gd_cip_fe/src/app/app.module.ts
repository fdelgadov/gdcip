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
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CrCampCatComponent } from './cr-camp-cat/cr-camp-cat.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginCipComponent,
    CategoriaComponent,
    CrearCampeonatoComponent,
    UserLoginComponent,
    AdminLoginComponent,
    MisCampeonatosComponent,
    CrCampCatComponent
  ],
  imports: [
    BrowserModule,
    FormsModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    MatDialogModule,
    BrowserAnimationsModule,
    CommonModule

  ],
  providers: [],
  bootstrap: [AppComponent]
  
})
export class AppModule { }
