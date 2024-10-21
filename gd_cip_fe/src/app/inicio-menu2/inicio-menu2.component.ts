import { Component, Input, OnInit } from '@angular/core';
import { Equipo, EquipoService } from '../services/equipo.service';
import { ListaCampeonatosService } from '../services/lista-campeonatos.service';
import { Campeonato, CampeonatoService } from '../services/campeonato.service';
import { EquipoCampeonato, EquipoCampeonatoService } from '../services/equipo-campeonato.service';
import { Observable, Subject, takeUntil } from 'rxjs';
import { GlobalService } from '../services/global.service';

export class Comentario {
  constructor(
    public nombre: string,
    public textoComentario: string,
    public fecha: string
  ) { }
}

@Component({
  selector: 'app-inicio-menu2',
  templateUrl: './inicio-menu2.component.html',
  styleUrls: ['./inicio-menu2.component.css']
})
export class InicioMenu2Component implements OnInit {

  idCampeonato = -1;
  @Input() campeonato!: Campeonato;

  equipos: any[] = []
  equiposEnGrupos: any[] = []

  equiposEnCampeonato$ = this.gs.equiposEnCampeonato$
  private destroy$ = new Subject<void>()

  numeroSeguidores = "125";
  privacidadTorneo = "Publico";

  constructor(
    private equipoService: EquipoService,
    private campeonatoService: CampeonatoService,
    private globalService: GlobalService,
    private equipoCampeonatoService: EquipoCampeonatoService,
    private gs: GlobalService,
  ) {
  }

  ngOnInit(): void {
    this.loadEquiposEnCampeonato();
    //this.cargarCampeonatos(this.idCampeonato);
  }

  loadEquiposEnCampeonato(){
    this.equiposEnCampeonato$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.equipos = data
        this.equiposEnGrupos = this.getEquiposEnGrupos(5)
      })
  }

  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      this.equipos = equipos.filter(equipo => equipo.campeonatoId == this.campeonato.id);
      console.log('Equipos del campeonato',this.equipos);
    });
  }

  cargarCampeonatos(idCampeonato: number): void {
    this.campeonatoService.getCampeonato(idCampeonato).subscribe((campeonato) => {
      this.campeonato = campeonato;
      console.log(this.campeonato); // Verifica los datos recibidos en la consola
    }, error => {
      console.error('Error al cargar campeonatos:', error);
    });
  }

  // Función para dividir los equipos en grupos
  getEquiposEnGrupos(tamañoGrupo: number) {
    console.log("getEquiposEnGrupos", this.equipos)
    let grupos = [];
    if (!this.equipos)
      return []
    for (let i = 0; i < this.equipos.length; i += tamañoGrupo) {
      grupos.push(this.equipos.slice(i, i + tamañoGrupo));
    }
    return grupos;
  }

  comentarios: Comentario[] = [
    new Comentario('Usuario 1', 'Este es un gran producto.', "17/06/2023"),
    new Comentario('Usuario 2', 'Me encanta su servicio al cliente.', "17/06/2023"),
  ];

  ngOnDestroy(){
    this.destroy$.next()
    this.destroy$.complete()
  }
}
