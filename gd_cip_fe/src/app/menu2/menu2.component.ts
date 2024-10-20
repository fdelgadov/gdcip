import { Input } from '@angular/core';
import { Route, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Observable, Subscription } from 'rxjs'; // Importa Subscription de rxjs
import { RolUsuarioService } from '../rol-usuario.service';
import { Campeonato, CampeonatoService } from '../services/campeonato.service';

@Component({
  selector: 'app-menu2',
  templateUrl: './menu2.component.html',
  styleUrls: ['./menu2.component.css']
})
export class Menu2Component implements OnInit {

  idCampeonato: number = -1;

  campeonato$!: Observable<Campeonato>;

  campeonato!: Campeonato;
  nuevoCampeonatoOpen= true;
  isLoggedIn= true;
  esAdministrador = false;

  deporte = this.gs.Deporte;

  private subscription!: Subscription;

  vistapartidoisopen = false;
  menuItems = {
    inicioMenu: true,
    clasificacionMenu: false,

  };
  
  constructor(
    private route: ActivatedRoute,
    private rolUsuarioService: RolUsuarioService,
    private campeonatoService: CampeonatoService,
    private router: Router,
    private gs: GlobalService,
  ) {}
  menuItemsCenter = {
    vistaPartido: false,
    vistaClasificacion: true,
  };

  ngOnInit(): void {
    
    this.subscription = this.rolUsuarioService.esAdministrador$.subscribe(esAdministrador => {
      this.esAdministrador = true;
    });
    
    this.route.queryParamMap.subscribe(paramMap => {
      const id = paramMap.get('id');
      console.log('ID recibido:', id);
      this.idCampeonato = Number(id);
      
      this.gs.setCampeonatoSelected(this.idCampeonato);

      this.campeonato$ = this.campeonatoService.getCampeonato(this.idCampeonato)
      //this.cargarCampeonatos(this.idCampeonato);
    });
  }

  cargarCampeonatos(idCampeonato: number): void {
    this.campeonatoService.getCampeonato(idCampeonato).subscribe((campeonato) => {
      this.campeonato = campeonato;
      this.gs.setCampeonatoSelected(this.idCampeonato);
      console.log(this.campeonato); // Verifica los datos recibidos en la consola
    }, error => {
      console.error('Error al cargar campeonatos:', error);
    });
  }

  resetMenuItems() {
    Object.keys(this.menuItems).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItems as {[key: string]: boolean})[key] = false;
    });
  }

  resetMenuItemCenter() {
    Object.keys(this.menuItemsCenter).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItemsCenter as {[key: string]: boolean})[key] = false;
    });
  }

  onVistaPartidoOpen() {
    this.resetMenuItemCenter();
    this.menuItemsCenter.vistaPartido = true;

  }
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  toMenu1(){
    this.router.navigate(["/menu1"])
  }
}
