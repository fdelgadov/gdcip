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

  Grupos = [
    { label: 'Grupo A', value: 1 },
    { label: 'Grupo B', value: 2 }
  ];

  campeonato$!: Observable<Campeonato>;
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
    private equipoCampeonatoService: EquipoCampeonatoService,
    private gs: GlobalService,
  ) {
  }

  ngOnInit(): void {
    this.loadEquiposEnCampeonato();
  }

  loadEquiposEnCampeonato(){
    this.equiposEnCampeonato$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.equipos = data
        this.equiposEnGrupos = this.getEquiposEnGrupos(5)
      })

      //console.log('Equipos de este campeonato', this.equipos)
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


  getGrupoNombre(grupoId: number | null): string {
    const grupo = this.Grupos.find(g => g.value === grupoId);
    return grupo ? grupo.label : 'Equipo sin grupo';
  }

  // Función para manejar el cambio en ng-select
  onGrupoChange(equipo: any) {
    this.equipoService.updateEquipo(equipo).subscribe({
      next: (actualizado) => console.log(`Equipo actualizado: ${actualizado.nombre} con grupoId ${actualizado.grupoId}`),
      error: (error) => console.error('Error al actualizar el equipo', error),
    });
  }

  ngOnDestroy(){
    this.destroy$.next()
    this.destroy$.complete()
  }
}
