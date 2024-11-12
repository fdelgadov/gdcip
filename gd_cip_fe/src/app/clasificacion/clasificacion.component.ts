import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';
import { ClasificacionService, ClasificacionData } from '../services/clasificacion.service';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/campeonato.service';
import { Equipo } from '../services/equipo.service';
import { combineLatest, Observable, Subject, take, takeUntil } from 'rxjs';
import { PartidoDTO } from '../services/partidos.service';

@Component({
  selector: 'app-clasificacion',
  templateUrl: './clasificacion.component.html',
  styleUrls: ['./clasificacion.component.css']
})
export class ClasificacionComponent implements OnInit, OnDestroy {

  campeonato$!: Observable<Campeonato>;
  @Input() campeonato!: Campeonato

  selectedView: string = 'admin';
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'e', 'p', 'gf', 'gc', 'dif'];
  isGrouped: boolean = false;
  
  selectedPhase: string = '1';
  selectedCampeonatoId: number = -1;//para el filtrado por campeonato
  campeonatoTipo: number = -1; //variable para simular si es todos contra todos(t+t) o por grupos(G). 1=T+T 2=G 

  //Variables para clasificacion
  groups: { name: string, teams: any[] }[] = [];//por grupos
  allTeamsDataSource: any[] = [];//array de todos los equipos
  allTeamsDataSourceGroups: any[] = []; // para clasificación por grupos

  grupoADataSource:any[] = [];//array de todos los equipos que pertenecen a un grupo
  grupoBDataSource:any[] = [];

  semiFinalMatches: { team1: string; team2: string; }[] = [];
  finalMatch: { team1: string; team2: string; } = { team1: '', team2: '' };
  
  equipos!: Map<number, string>

  destroy$ = new Subject<void>()

  constructor(
    public dialog: MatDialog, 
    private clasificacionService: ClasificacionService, 
    private router: Router,
    private gs: GlobalService) 
  {}

  ngOnInit(): void {
    console.log("clasificacionComponent.ngOnInit()")
    this.loadClasificacionDataNuevo()
  }

  ngOnDestroy(): void {
    console.log("ClasificacionComponent.onDetroy()")
    this.destroy$.next()
    this.destroy$.complete()
  }
  
  //Nueva implementacion de loadClasificacionData
  loadClasificacionDataNuevo(){
    console.log("loadClasificacionDataNuevo()")
    this.selectedCampeonatoId = this.campeonato.id

    combineLatest([
      this.gs.equiposEnCampeonato$,
      this.clasificacionService.getClasificacionData(this.selectedCampeonatoId),
    ])
    .pipe(take(1))
    .subscribe(([equiposEnCampeonatoData, clasificacionData]) => {
      this.loadClasificacion(equiposEnCampeonatoData, clasificacionData)
    })

    this.gs.updatePartido$
    .pipe(takeUntil(this.destroy$))
    .subscribe(data => {
      //Los equiposEnCampeonato se cargan mas de una vez, posteriormente debe cambiarse
      combineLatest([
        this.gs.equiposEnCampeonato$,
        this.clasificacionService.getClasificacionData(this.selectedCampeonatoId),
      ])
      .pipe(take(1))
      .subscribe(([equiposEnCampeonatoData, clasificacionData]) => {
        this.loadClasificacion(equiposEnCampeonatoData, clasificacionData)
      })
    })
  }

  loadClasificacion(equiposEnCampeonato: Equipo[], clasificacionData: ClasificacionData){
    console.log("combineObserver")
    console.log("equiposEnCampeonato", equiposEnCampeonato)
    console.log("clasificacionData", clasificacionData)

    this.equipos = equiposEnCampeonato.reduce((map, equipo) => {
      map.set(equipo.id, equipo.nombre)
      return map
    }, new Map<number, string>())

    //Mapeo de la clasificación actual
    const clasificacionEquiposIds = clasificacionData.detalle.map(d => d.clasificacionDet.claDetEquipoId);

    //Todos contra todos
    this.allTeamsDataSource = clasificacionData.detalle.map(d => ({
      id: d.clasificacionDet.claDetEquipoId,
      grupoId: equiposEnCampeonato.find(e => e.id === d.clasificacionDet.claDetEquipoId)?.grupoId ?? null,
      position: d.posicion,
      team: this.equipos.get(d.clasificacionDet.claDetEquipoId),
      pts: d.clasificacionDet.claDetPuntos ?? 0,
      j: d.clasificacionDet.claDetJuegos ?? 0,
      g: d.clasificacionDet.claDetGanados ?? 0,
      e: d.clasificacionDet.claDetEmpates ?? 0,
      p: d.clasificacionDet.claDetPerdidos ?? 0,
      gf: d.clasificacionDet.claDetGolesFavor ?? 0,
      gc: d.clasificacionDet.claDetGolesContra ?? 0,
      dif: d.clasificacionDet.claDetDiferenciaPuntos ?? 0
    }));

    //Agregar equipos que no estaban en la clasificación inicial
    //En otras palabras que le sean asignados datos inciales a los que no se les inciializo en el partido
    let lastPosition = this.allTeamsDataSource.length;

    equiposEnCampeonato.forEach((equipo: Equipo) => {
      if (!clasificacionEquiposIds.includes(equipo.id)) {
        lastPosition++;
        this.allTeamsDataSource.push({
          id: equipo.id,
          grupoId: equipo.grupoId,
          position: lastPosition,
          team: equipo.nombre,
          pts: 0,
          j: 0,
          g: 0,
          e: 0,
          p: 0,
          gf: 0,
          gc: 0,
          dif: 0
        });
      }
    });

    // Crear una copia para la clasificación por grupos
    this.allTeamsDataSourceGroups = [...this.allTeamsDataSource];

     // Llamar a divideTeamsIntoGroups solo si se necesita la clasificación por grupos, por ahora solo llo manejo cone sa condicional
     if (this.campeonato.tituloCampeonato == 'Campeonato Grupos' ) {
      this.divideTeamsIntoGroups();
    }
    console.log("allTeamsDataSource", this.allTeamsDataSource);
    console.log("allTeamsDataSourceGroups", this.allTeamsDataSourceGroups);
    //this.divideTeamsIntoGroups();
  }

  // Dividir y ordenar equipos en dos grupos: A y B por el grupoId de cada equipo
  divideTeamsIntoGroups() {
    // Trabaja exclusivamente sobre `allTeamsDataSourceGroups`
    const grupoA = this.allTeamsDataSourceGroups.filter(equipo => equipo.grupoId === 1);
    const grupoB = this.allTeamsDataSourceGroups.filter(equipo => equipo.grupoId === 2);

    const ordenarEquipos = (equipoA: any, equipoB: any) => {
      if (equipoB.pts !== equipoA.pts) return equipoB.pts - equipoA.pts;
      if (equipoB.dif !== equipoA.dif) return equipoB.dif - equipoA.dif;
      return equipoB.gf - equipoA.gf;
    };

    grupoA.sort(ordenarEquipos);
    grupoB.sort(ordenarEquipos);

    grupoA.forEach((equipo, index) => equipo.position = index + 1);
    grupoB.forEach((equipo, index) => equipo.position = index + 1);

    this.groups = [
      { name: 'Grupo A', teams: grupoA },
      { name: 'Grupo B', teams: grupoB },
    ];

    console.log("Grupos formados y ordenados:", this.groups);
  }

  onPhaseChange(event: any): void {
    this.selectedPhase = event.target.value;
    this.updatePhaseData();
  }

  toggleGroup(event: any): void {
    this.isGrouped = event.checked;
  }

  openMenuCampeonato(): void {
    this.dialog.open(MenuCampeonatoComponent);
  }

  //Esto todavia no es funcional, es de fase 2
  updatePhaseData(): void {
    if (this.selectedPhase === '2') {
      const topTeams = this.allTeamsDataSource.slice(0, 4);
      this.semiFinalMatches = [
        { team1: topTeams[0].team, team2: topTeams[1].team },
        { team1: topTeams[2].team, team2: topTeams[3].team }
      ];
      this.finalMatch = { team1: '', team2: '' };
    }
  }
//Obtiene los datos para mostrar en Equipo-vista
  setTeamData(row: any): void {
    this.clasificacionService.setSelectedTeam({
      name: row.team,
      wins: row.g,
      draws: row.e,
      loses: row.p,
      id: row.id
    });
    this.router.navigate(['/equipo-vista']);//esto navegabilidad, debe arreglarse en front
  }

  //envia los datos al momento de seleccionar el equipo en la tabla clasificacion
  onRowClick(row: any): void {
    this.setTeamData(row);
  }
}

