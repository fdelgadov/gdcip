import { Component, Input, OnInit, OnDestroy, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';//
import { ClasificacionService, ClasificacionData } from '../services/clasificacion.service';//Por ahora usa el servicio de futbol
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/campeonato.service';
import { Equipo } from '../services/equipo.service';
import { combineLatest, Subject, Subscription, take, takeUntil } from 'rxjs';
import { VoleyMatchDTO } from '../services/partidos-volley.service';
import { EditarResultadoVoleyComponent } from '../editar-resultado-voley/editar-resultado-voley.component';

@Component({
  selector: 'app-clasificacion-voley',
  templateUrl: './clasificacion-voley.component.html',
  styleUrls: ['./clasificacion-voley.component.css']
})
export class ClasificacionVoleyComponent implements OnInit, OnDestroy {

  @Input() campeonato!: Campeonato
  @Input() partido!: VoleyMatchDTO;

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
    this.loadClasificacionDataNuevo();
  }

  ngOnDestroy(): void {
    console.log("ClasificacionComponent.onDetroy()")
    this.destroy$.next()
    this.destroy$.complete()
  }


  //Nueva implementacion de loadClasificacionData
  loadClasificacionDataNuevo(){
    this.selectedCampeonatoId = this.campeonato.id;

    combineLatest([
      this.gs.equiposEnCampeonato$,
      this.gs.partidosSubject$,
    ])
    .pipe(take(1))
    .subscribe(([equiposEnCampeonatoData, partidos]) => {
      this.calculateClasificacion(equiposEnCampeonatoData, partidos);
    });
    
    this.gs.updatePartido$
    .pipe(takeUntil(this.destroy$))
    .subscribe(data => {
      combineLatest([
        this.gs.equiposEnCampeonato$,
        this.gs.partidosSubject$,
      ])
      .pipe(take(1))
      .subscribe(([equiposEnCampeonatoData, partidos]) => {
        this.calculateClasificacion(equiposEnCampeonatoData, partidos);
      });
    });
  }


  /*loadClasificacion(equiposEnCampeonato: Equipo[], clasificacionData: ClasificacionData){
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
  }*/

  calculateClasificacion(equiposEnCampeonato: Equipo[], partidos: VoleyMatchDTO[]) {
    const equipoStats = new Map<number, any>();

    // Inicializa estadísticas para cada equipo
    equiposEnCampeonato.forEach(equipo => {
        equipoStats.set(equipo.id, {
            id: equipo.id,
            team: equipo.nombre,
            pts: 0,
            j: 0,
            g: 0,
            p: 0,
            f: 0,
            c: 0,
            ds: 0,
            dp: 0,
        });
    });

    // Procesa cada partido para actualizar estadísticas
    partidos.forEach(match => {
        const equipo1 = equipoStats.get(match.equipo1Id);
        const equipo2 = equipoStats.get(match.equipo2Id);

        if (!equipo1 || !equipo2) return;

        let setsGanadosEquipo1 = 0;
        let setsGanadosEquipo2 = 0;
        const setsEquipo1 = [match.puntaje11, match.puntaje21, match.puntaje31, match.puntaje41, match.puntaje51];
        const setsEquipo2 = [match.puntaje12, match.puntaje22, match.puntaje32, match.puntaje42, match.puntaje52];

        // Cuenta los sets ganados por cada equipo
        for (let i = 0; i < setsEquipo1.length; i++) {
            if (setsEquipo1[i] > setsEquipo2[i]) setsGanadosEquipo1++;
            else if (setsEquipo2[i] > setsEquipo1[i]) setsGanadosEquipo2++;
        }

        // Actualiza juegos jugados
        equipo1.j++;
        equipo2.j++;

        // Actualiza ganados y perdidos
        if (setsGanadosEquipo1 > setsGanadosEquipo2) {
            equipo1.g++;
            equipo2.p++;
            equipo1.pts += 3; // 3 puntos por victoria
        } else if (setsGanadosEquipo2 > setsGanadosEquipo1) {
            equipo2.g++;
            equipo1.p++;
            equipo2.pts += 3;
        } else {
            equipo1.pts += 1; // 1 punto por empate
            equipo2.pts += 1;
        }

        // Actualiza sets a favor y en contra
        equipo1.f += setsGanadosEquipo1;
        equipo1.c += setsGanadosEquipo2;
        equipo2.f += setsGanadosEquipo2;
        equipo2.c += setsGanadosEquipo1;

        // Calcula diferencias
        equipo1.ds = equipo1.f - equipo1.c;
        equipo2.ds = equipo2.f - equipo2.c;
        equipo1.dp += setsEquipo1.reduce((a, b) => a + b, 0) - setsEquipo2.reduce((a, b) => a + b, 0);
        equipo2.dp += setsEquipo2.reduce((a, b) => a + b, 0) - setsEquipo1.reduce((a, b) => a + b, 0);
    });

    // Convierte Map a Array y ordena según los criterios de clasificación
    this.allTeamsDataSource = Array.from(equipoStats.values()).sort((a, b) => {
        return b.pts - a.pts || b.ds - a.ds || b.dp - a.dp;
    });

    this.allTeamsDataSource.forEach((team, index) => {
      team.position = index + 1;
  });
}

  
  // Calcula la cantidad de sets ganados por un equipo en el partido
  /*calculateSetsWon(match: VoleyMatchDTO, equipo: 'equipo1' | 'equipo2'): number {
    let setsWon = 0;
    
    if (equipo === 'equipo1') {
      if (match.puntaje11 > match.puntaje12) setsWon++;
      if (match.puntaje21 > match.puntaje22) setsWon++;
      if (match.puntaje31 > match.puntaje32) setsWon++;
      if (match.puntaje41 > match.puntaje42) setsWon++;
      if (match.puntaje51 > match.puntaje52) setsWon++;
    } else {
      if (match.puntaje12 > match.puntaje11) setsWon++;
      if (match.puntaje22 > match.puntaje21) setsWon++;
      if (match.puntaje32 > match.puntaje31) setsWon++;
      if (match.puntaje42 > match.puntaje41) setsWon++;
      if (match.puntaje52 > match.puntaje51) setsWon++;
    }

    return setsWon;
  }*/

  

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
