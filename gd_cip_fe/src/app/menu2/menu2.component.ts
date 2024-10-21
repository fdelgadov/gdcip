import { Input } from '@angular/core';
import { Route, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { combineLatest, Observable, Subject, Subscription, takeUntil } from 'rxjs'; // Importa Subscription de rxjs
import { RolUsuarioService } from '../rol-usuario.service';
import { Campeonato, CampeonatoService } from '../services/campeonato.service';
import { EquipoCampeonato, EquipoCampeonatoService } from '../services/equipo-campeonato.service';
import { Equipo, EquipoService } from '../services/equipo.service';

@Component({
  selector: 'app-menu2',
  templateUrl: './menu2.component.html',
  styleUrls: ['./menu2.component.css']
})
export class Menu2Component implements OnInit {

  idCampeonato: number = -1;

  campeonato$!: Observable<Campeonato>;
  private destroy$ = new Subject<void>()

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
    private equipoCampeonatoService: EquipoCampeonatoService,
    private equipoService: EquipoService,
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
      //Get Campeonato de forma asíncrona
      this.campeonato$ = this.campeonatoService.getCampeonato(this.idCampeonato)

      /*
      this.campeonato$.subscribe(data => {
        //Get relacion de EquipoCampeonato (equipos en campeonato)
        this.equipoCampeonatoService.findByCampeonatoId(this.idCampeonato).subscribe(data => {
          this.equipoCampeonato_ = data
        })
      })

      //Get todos los equipos
      this.equipoService.getEquipos().subscribe(data => {
        //List -> Map
        this.equiposMap = data.reduce((map, equipo) => {
          map.set(equipo.id, equipo)
          return map
        }, new Map<number, Equipo>())

      })

      this.equipoCampeonato_.forEach(element => {
        let equipo = this.equiposMap.get(element.equipoId)
        if (equipo)
          this.gs.addEquipoEnCampeonato(equipo)
      });
      //this.cargarCampeonatos(this.idCampeonato);
      */
    });

    combineLatest([
      this.equipoCampeonatoService.findByCampeonatoId(this.idCampeonato),
      this.equipoService.getEquipos()
    ])
    .pipe(takeUntil(this.destroy$))
    .subscribe(([equipoCampeonatoData, equiposData]) => {
      //console.log("equipoCampeonato", equipoCampeonatoData)
      //console.log("equiposData", equiposData)
      let equipos: any[] = []
      equipoCampeonatoData.forEach(element => {
        equipos.push(equiposData.filter(equipo => equipo.id == element.equipoId)[0])
      })
      //console.log("equipos", equipos)
      this.gs.updateEquipoCampeonato(equipos)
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
    this.destroy$.next()
    this.destroy$.complete()
  }

  toMenu1(){
    this.router.navigate(["/menu1"])
  }
}
