import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginCipComponent } from './login-cip/login-cip.component';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { MatDialogModule } from '@angular/material/dialog'//ng add @angular/material
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatOptionModule } from '@angular/material/core'; // Importa el módulo de MatOption
import { MatInputModule } from '@angular/material/input'; // Importa el módulo de MatInput si usas inputs

import { CommonModule } from '@angular/common';

import { CategoriaComponent } from './categoria/categoria.component';
import { CrearCampeonatoComponent } from './features/championships/crear-campeonato/crear-campeonato.component';
import { UserLoginComponent } from './features/auth/user-login/user-login.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { MisCampeonatosComponent } from './features/championships/mis-campeonatos/mis-campeonatos.component';
import { OAuthModule } from 'angular-oauth2-oidc';
import { Menu1Component } from './menu1/menu1.component';
import { Menu2Component } from './menu2/menu2.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { VistaPartidoComponent } from './features/matches/vista-partido/vista-partido.component';  /*Jess*/
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CrCampCatComponent } from './features/championships/cr-camp-cat/cr-camp-cat.component';
import { RegisterUserComponent } from './register-user/register-user.component';
import { InicioMenu2Component } from './inicio-menu2/inicio-menu2.component';
import { MenuCampeonatoComponent } from './menu-campeonato/menu-campeonato.component';
import { ListaEquiposComponent } from './features/teams/lista-equipos/lista-equipos.component';
import { AgregarEquipoComponent } from './features/teams/agregar-equipo/agregar-equipo.component';
import { TablaPartidosComponent } from './features/matches/tabla-partidos/tabla-partidos.component';
import { EditarResultadoComponent } from './features/matches/editar-resultado/editar-resultado.component';
import { EditableBoxComponent } from './features/matches/editable-box/editable-box.component';
import { ClasificacionComponent } from './features/standings/clasificacion/clasificacion.component';
import { EquipoVistaComponent } from './features/teams/equipo-vista/equipo-vista.component';
import { TeamCardComponent } from './features/teams/equipo-vista/team-card/team-card.component';
import { PlayerListComponent } from './features/teams/equipo-vista/player-list/player-list.component';
import { MatchSummaryComponent } from './features/teams/equipo-vista/match-summary/match-summary.component';
import { GestInfoCampComponent } from './shared/components/gest-info-camp/gest-info-camp.component';
import { PlayerEditModalComponent } from './features/teams/equipo-vista/player-edit-modal/player-edit-modal.component';

import { OpcionesInfoCampeonatoComponent } from './features/championships/opciones-info-campeonato/opciones-info-campeonato.component';
import { GestionJugadoresComponent } from './features/players/gestion-jugadores/gestion-jugadores.component';
import { MatProgressBarModule } from '@angular/material/progress-bar'; // Importar el módulo
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Importaciones de Angular Material
import { MatListModule } from '@angular/material/list';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ListaCampeonatosComponent } from './features/championships/lista-campeonatos/lista-campeonatos.component';
import { ListaCampeonatosQueSigoComponent } from './features/championships/lista-campeonatos-que-sigo/lista-campeonatos-sigo.component';
import { ListaDeportesComponent } from './shared/components/lista-deportes/lista-deportes.component';
import { ClasificacionUsuarioComponent } from './features/standings/clasificacion-usuario/clasificacion-usuario.component';
import { EquipoVistaUsuarioComponent } from './features/teams/equipo-vista-usuario/equipo-vista-usuario.component';
import { BotonNuevoCampeonatoComponent } from './features/championships/boton-nuevo-campeonato/boton-nuevo-campeonato.component';
import { GestionUsuariosComponent } from './features/users/gestion-usuarios/gestion-usuarios.component';
import { MatTooltipModule } from '@angular/material/tooltip';

// angular select
import { NgSelectModule } from '@ng-select/ng-select';
import { TablaPartidosVoleyComponent } from './features/matches/tabla-partidos-voley/tabla-partidos-voley.component';
import { EditarResultadoVoleyComponent } from './features/matches/editar-resultado-voley/editar-resultado-voley.component';
import { ClasificacionVoleyComponent } from './features/standings/clasificacion-voley/clasificacion-voley.component';
import { EqvoleyVistaComponent } from './features/teams/eqvoley-vista/eqvoley-vista.component';
import { VteamCardComponent } from './features/teams/eqvoley-vista/vteam-card/vteam-card.component';
import { VplayerListComponent } from './features/teams/eqvoley-vista/vplayer-list/vplayer-list.component';
import { VmatchSummaryComponent } from './features/teams/eqvoley-vista/vmatch-summary/vmatch-summary.component';
import { ConfirmationComponent } from './shared/components/confirmation/confirmation.component';
import { EditableBoxVoleyComponent } from './features/matches/editable-box-voley/editable-box-voley.component';
import { ConfirmationPopupComponent } from './shared/components/confirmation-popup/confirmation-popup.component';
// Importa el módulo de paginación
import { MatPaginatorModule } from '@angular/material/paginator';
import { OctavosComponent } from './features/standings/clasificacion/octavos/octavos.component';
import { CuartosComponent } from './features/standings/clasificacion/cuartos/cuartos.component';
import { SemifinalesComponent } from './features/standings/clasificacion/semifinales/semifinales.component';
import { FinalesComponent } from './features/standings/clasificacion/finales/finales.component';
import { AuthModule } from '@auth0/auth0-angular';
import { MenuCampeonatoCategoriasComponent } from './features/championships/menu-campeonato-categorias/menu-campeonato-categorias.component';
import { VfinalesComponent } from './features/standings/clasificacion-voley/vfinales/vfinales.component';
import { VOctavosComponent } from './features/standings/clasificacion-voley/voctavos/voctavos.component';
import { VCuartosComponent } from './features/standings/clasificacion-voley/vcuartos/vcuartos.component';
import { VSemifinalesComponent } from './features/standings/clasificacion-voley/vsemifinales/vsemifinales.component';
import { HasRoleDirective } from './directives/has-role.directive';
import { JwtInterceptor } from './core/interceptors/jwt.interceptor';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { SidebarComponent } from './core/layout/sidebar/sidebar.component';
import { AppLayoutComponent } from './core/layout/app-layout/app-layout.component';
import { NavbarComponent } from './core/layout/navbar/navbar.component';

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
    EditableBoxComponent,
    ClasificacionComponent,
    EquipoVistaComponent,
    TeamCardComponent,
    PlayerListComponent,
    MatchSummaryComponent,
    GestInfoCampComponent,
    PlayerEditModalComponent,
    Menu2Component,
    VistaPartidoComponent,
    OpcionesInfoCampeonatoComponent,
    MenuCampeonatoComponent,
    GestionJugadoresComponent,
    ListaCampeonatosComponent,
    ListaCampeonatosQueSigoComponent,
    ListaDeportesComponent,
    ClasificacionUsuarioComponent,
    EquipoVistaUsuarioComponent,
    BotonNuevoCampeonatoComponent,
    GestionUsuariosComponent,
    TablaPartidosVoleyComponent,
    EditarResultadoVoleyComponent,
    ClasificacionVoleyComponent,
    EqvoleyVistaComponent,
    VteamCardComponent,
    VplayerListComponent,
    VmatchSummaryComponent,
    ConfirmationComponent,
    EditableBoxVoleyComponent,
    ConfirmationPopupComponent,
    OctavosComponent,
    CuartosComponent,
    SemifinalesComponent,
    FinalesComponent,
    MenuCampeonatoCategoriasComponent,
    VfinalesComponent,
    VOctavosComponent,
    VCuartosComponent,
    VSemifinalesComponent,
    HasRoleDirective,
    SidebarComponent,
    AppLayoutComponent,
    NavbarComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    ReactiveFormsModule,
    HttpClientModule,
    OAuthModule.forRoot(),
    NoopAnimationsModule,
    FormsModule,
    BrowserAnimationsModule,
    CommonModule,
    MatDialogModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatSlideToggleModule,
    MatOptionModule,
    MatInputModule,
    // Importaciones de Angular Material
    MatInputModule,
    MatButtonModule,
    MatListModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    NgSelectModule,
    MatTooltipModule,
    MatPaginatorModule, // Agregado el módulo de paginación
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatProgressBarModule,
    AuthModule.forRoot({
      domain: 'dev-nhti1ktswj6imfpk.us.auth0.com',
      clientId: 'HCdQS5yFOSg8mB3wMyjafGfQFNC98NpG',
      cacheLocation: 'localstorage', // O 'sessionstorage'
      useRefreshTokens: true,
    }),
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
