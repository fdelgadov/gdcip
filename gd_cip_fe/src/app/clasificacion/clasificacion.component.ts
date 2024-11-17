import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';
import { ClasificacionService, ClasificacionData } from '../services/clasificacion.service';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/campeonato.service';
import { Equipo } from '../services/equipo.service';
import { combineLatest, Observable, of, Subject, switchMap, take, takeUntil } from 'rxjs';
import { PartidoDTO } from '../services/partidos.service';

@Component({
  selector: 'app-clasificacion',
  templateUrl: './clasificacion.component.html',
  styleUrls: ['./clasificacion.component.css']
})
export class ClasificacionComponent implements OnInit, OnDestroy {

  @Input() campeonato!: Campeonato
  
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'e', 'p', 'gf', 'gc', 'dif'];
  isGrouped: boolean = false;
  
  selectedPhase: string = '1';
  selectedCampeonatoId: number = -1;//para el filtrado por campeonato

  //Variables para clasificacion
  groups: { name: string, teams: any[] }[] = [];//por grupos
  allTeamsDataSource: any[] = [];//array de todos los equipos
  allTeamsDataSourceGroups: any[] = []; // para clasificación por grupos

  grupoADataSource:any[] = [];//array de todos los equipos que pertenecen a un grupo
  grupoBDataSource:any[] = [];

  semiFinalMatches: { team1: string; team2: string; }[] = [];
  finalMatch: { team1: string; team2: string; } = { team1: '', team2: '' };
   //Extraer los equipos que pasaron 
   topTeamsPerGroup: { groupName: string; teams: any[] }[] = [];
   equiposClasificados: any[] = []; // Array para almacenar los equipos clasificados
   equiposEnCampeonato: Equipo[] = [];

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
  
  // Nueva implementación de loadClasificacionData
loadClasificacionDataNuevo(): void {
  this.selectedCampeonatoId = this.campeonato.id;

  const loadData = () => {
    combineLatest([
      this.gs.equiposEnCampeonato$,
      this.clasificacionService.getClasificacionData(this.selectedCampeonatoId),
    ])
      .pipe(take(1))
      .subscribe({
        next: ([equipos, clasificacion]) => {
          this.mapEquipos(equipos);
          const data = this.processClasificacionData(equipos, clasificacion);
          this.allTeamsDataSource = data.allTeamsDataSource;
          this.groups = data.groups;
          if(this.equiposEnCampeonato.length <= 4){
            this.extraerEquiposFinales();
          }else if(this.equiposEnCampeonato.length > 4 && this.equiposEnCampeonato.length <= 8){
            this.extraerEquiposSemifinales();
          }else if(this.equiposEnCampeonato.length > 8 && this.equiposEnCampeonato.length <= 12){
            this.extraerEquiposCuartos();
          }else if(this.equiposEnCampeonato.length > 12){
            this.extraerEquiposOctavos();
          }
        },
        error: (err) => {
          console.error("Error cargando clasificación:", err);
        }
      });
  };

  // Carga inicial
  loadData();
  // Actualización
  this.gs.updatePartido$
    .pipe(takeUntil(this.destroy$))
    .subscribe(() => {
      console.log("Evento de actualización recibido. Recargando datos...");
      loadData();
    });
}

private mapEquipos(equipos: Equipo[]): void {
  this.equipos = equipos.reduce((map, equipo) => {
    map.set(equipo.id, equipo.nombre);
    return map;
  }, new Map<number, string>());
}

private processClasificacionData(equipos: Equipo[], clasificacion: ClasificacionData) {
  const allTeamsDataSource = clasificacion.detalle.map((d) => ({
    id: d.clasificacionDet.claDetEquipoId,
    grupoId: equipos.find((e) => e.id === d.clasificacionDet.claDetEquipoId)?.grupoId ?? null,
    position: d.posicion,
    team: this.equipos.get(d.clasificacionDet.claDetEquipoId),
    pts: d.clasificacionDet.claDetPuntos ?? 0,
    j: d.clasificacionDet.claDetJuegos ?? 0,
    g: d.clasificacionDet.claDetGanados ?? 0,
    e: d.clasificacionDet.claDetEmpates ?? 0,
    p: d.clasificacionDet.claDetPerdidos ?? 0,
    gf: d.clasificacionDet.claDetGolesFavor ?? 0,
    gc: d.clasificacionDet.claDetGolesContra ?? 0,
    dif: d.clasificacionDet.claDetDiferenciaPuntos ?? 0,
  }));

  this.addMissingTeams(equipos, allTeamsDataSource);
  const groups = this.divideTeamsIntoGroups(allTeamsDataSource);

  return { allTeamsDataSource, groups };
}

private addMissingTeams(equipos: Equipo[], allTeamsDataSource: any[]): void {
  const clasificacionIds = allTeamsDataSource.map((t) => t.id);
  let lastPosition = allTeamsDataSource.length;

  equipos.forEach((equipo) => {
    if (!clasificacionIds.includes(equipo.id)) {
      lastPosition++;
      allTeamsDataSource.push({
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
        dif: 0,
      });
    }
  });
}

  private divideTeamsIntoGroups(allTeams: any[]): { name: string; teams: any[] }[] {
    const groups = new Map<number, any[]>();

    // Clasificar equipos por grupo
    allTeams.forEach((team) => {
      if (!groups.has(team.grupoId)) {
        groups.set(team.grupoId, []);
      }
      groups.get(team.grupoId)!.push(team);
    });

    //Ordenar equipos dentro de cada grupo
    groups.forEach((group) => {
      group.sort((a, b) =>
        b.pts !== a.pts ? b.pts - a.pts : b.dif !== a.dif ? b.dif - a.dif : b.gf - a.gf
      );
      group.forEach((team, i) => (team.position = i + 1));
    });

    
    // Crear el resultado ordenado por grupoId y filtrar grupos no válidos
    return Array.from(groups.entries())
      .sort(([grupoIdA], [grupoIdB]) => grupoIdA - grupoIdB) 
      .map(([grupoId, teams]) => ({
        name: `Grupo ${String.fromCharCode(64 + grupoId)}`, 
        teams,
      }))
      .filter(group => group.name.trim() !== 'Grupo @' && group.teams.length > 0); // Filtrar grupos no válidos
  }


  extraerEquiposFinales(): void {
    // Extraemos los 2 primeros equipos de cada grupo
    this.topTeamsPerGroup = this.groups.map(group => ({
      groupName: group.name,
      teams: group.teams.slice(0, 1),
    }));
    this.equiposClasificados = this.topTeamsPerGroup.flatMap(group => group.teams); 
    console.log('Equipos clasificados finales:', this.equiposClasificados);
  }

  extraerEquiposSemifinales(): void {
    this.topTeamsPerGroup = this.groups.map(group => ({
      groupName: group.name,
      teams: group.teams.slice(0, 2), // Extrae los 2 primeros equipos de cada grupo
    }));

    this.equiposClasificados = this.topTeamsPerGroup.flatMap(group => group.teams);
    console.log('Equipos clasificados semifinales', this.equiposClasificados);
  }
  
  extraerEquiposCuartos(): void {
    this.topTeamsPerGroup = this.groups.map(group => ({
      groupName: group.name,
      teams: group.teams.slice(0, 4), // Extrae los 4 primeros equipos de cada grupo
    }));
    this.equiposClasificados = this.topTeamsPerGroup.flatMap(group => group.teams);
    console.log('Equipos clasificados cuartos', this.equiposClasificados);
  }

  extraerEquiposOctavos(): void {
    this.topTeamsPerGroup = this.groups.map(group => ({
      groupName: group.name,
      teams: group.teams.slice(0, 8), // Extrae los 8 primeros equipos de cada grupo
    }));
    this.equiposClasificados = this.topTeamsPerGroup.flatMap(group => group.teams);
    console.log('Equipos clasificados octavos', this.equiposClasificados);
  }



  onPhaseChange(event: any): void {
    this.selectedPhase = event.target.value;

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

