import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';//
import { ClasificacionService, ClasificacionData } from '../services/clasificacion.service';//Por ahora usa el servicio de futbol
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/campeonato.service';
import { Equipo } from '../services/equipo.service';
import { combineLatest, Subject, take, takeUntil } from 'rxjs';

@Component({
  selector: 'app-clasificacion-voley',
  templateUrl: './clasificacion-voley.component.html',
  styleUrls: ['./clasificacion-voley.component.css']
})
export class ClasificacionVoleyComponent implements OnInit, OnDestroy {

  @Input() campeonato!: Campeonato

  selectedView: string = 'admin';
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'p', 'f', 'c', 'ds', 'dp'];
  isGrouped: boolean = false;
  selectedPhase: string = '1';
  selectedCampeonatoId: number = -1;//para el filtrado por campeonato

  groups: { name: string, teams: any[] }[] = [];//por grupos
  allTeamsDataSource: any[] = [];//array de todos los equipos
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

    /*this.gs.campeonatoSelected$.subscribe(idCampeonato =>{
      if (idCampeonato !== -1) { 
        this.selectedCampeonatoId = idCampeonato; 
        this.loadClasificacionData(); 
      }
    });*/
    /*this.selectedCampeonatoId = this.campeonato.id;
    this.loadClasificacionData()
    this.gs.updatePartido$.subscribe(() => {
      this.loadClasificacionData();
    })*/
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

    this.allTeamsDataSource = clasificacionData.detalle.map(d => ({
      id: d.clasificacionDet.claDetEquipoId,
      grupoId: equiposEnCampeonato.find(e => e.id === d.clasificacionDet.claDetEquipoId)?.grupoId ?? null,
      position: d.posicion,
      team: this.equipos.get(d.clasificacionDet.claDetEquipoId),
      pts: d.clasificacionDet.claDetPuntos ?? 0, 
      j: d.clasificacionDet.claDetJuegos ?? 0,  //juegos
      g: d.clasificacionDet.claDetGanados ?? 0, //ganados
      p: d.clasificacionDet.claDetPerdidos ?? 0, //perdidos
      f: d.clasificacionDet.claDetGolesFavor ?? 0,  //Sets a favor
      c: d.clasificacionDet.claDetGolesContra ?? 0, //Sets en contra
      ds: d.clasificacionDet.claDetEmpates ?? 0,//Diferencia de sets
      dp: d.clasificacionDet.claDetDiferenciaPuntos ?? 0//Diferencia de puntos
    }));
    console.log("allTeamsDataSource", this.allTeamsDataSource);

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
          p: 0,
          f: 0,
          c: 0,
          ds: 0,
          dp: 0
        });
      }
    });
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
      draws: row.j,
      loses: row.p,
      id: row.id
    });
    this.router.navigate(['/Team-Voley']);
  }
//envia los datos al momento de seleccionar el equipo en la tabla clasificacion
  onRowClick(row: any): void {
    this.setTeamData(row);
  }

}
