import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';
import { ClasificacionService } from '../services/clasificacion.service';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/campeonato.service';
import { Equipo } from '../services/equipo.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-clasificacion',
  templateUrl: './clasificacion.component.html',
  styleUrls: ['./clasificacion.component.css']
})
export class ClasificacionComponent implements OnInit {

  @Input() campeonato!: Campeonato

  selectedView: string = 'admin';
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'e', 'p', 'gf', 'gc', 'dif'];
  isGrouped: boolean = false;
  selectedPhase: string = '1';
  selectedCampeonatoId: number = -1;//para el filtrado por campeonato

  groups: { name: string, teams: any[] }[] = [];//por grupos
  allTeamsDataSource: any[] = [];//array de todos los equipos
  semiFinalMatches: { team1: string; team2: string; }[] = [];
  finalMatch: { team1: string; team2: string; } = { team1: '', team2: '' };
  equipos: { [key: number]: string } = {}; //tabla equipos

  destroy$ = new Subject<void>()

  constructor(
    public dialog: MatDialog, 
    private clasificacionService: ClasificacionService, 
    private router: Router,
    private gs: GlobalService) 
  {}

  ngOnInit(): void {
    console.log("clasificacionComponent.ngOnInit()")
    /*
    this.loadClasificacionData()
    
    this.gs.updatePartido$.subscribe(() => {
      this.loadClasificacionData();
    })
    */
  }
  
  //Nueva implementacion de loadClasificacionData
  loadClasificacionDataNuevo(){
    this.selectedCampeonatoId = this.campeonato.id

    this.gs.equiposEnCampeonato$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.equipos = data.reduce((map: Map<number, Equipo>, equipo: Equipo) => {
          map.set(equipo.id, equipo)
        }, new Map<number, Equipo>())
      })
  }
  
  //Carga datos de clasificacion
  loadClasificacionData(): void {
    this.selectedCampeonatoId = this.campeonato.id
    console.log("Cargando clasificación", this.selectedCampeonatoId);
  
    //IMPLEMENTACION ANTERIOR
    this.gs.equiposEnCampeonato$.subscribe(data => {
      const equiposFiltrados = data
      this.equipos = equiposFiltrados.reduce((acc: any, equipo: any) => {
        acc[equipo.id] = equipo.nombre;
        return acc;
      }, {});
  
      this.clasificacionService.getClasificacionData(this.selectedCampeonatoId).subscribe(data => {
        console.log("ClasificacionData", data)
        // Asignar el claCabId correctamente
        data.cabecera.claCabId = this.selectedCampeonatoId;
  
        data.detalle.forEach(detalle => {
          detalle.clasificacionDet.claDetCabeceraId = this.selectedCampeonatoId;
        });
  
        const clasificacionEquiposIds = data.detalle.map(d => d.clasificacionDet.claDetEquipoId);
  
        this.allTeamsDataSource = data.detalle
          .filter(d => equiposFiltrados.some((e: Equipo) => e.id === d.clasificacionDet.claDetEquipoId))
          .map(d => ({
            id: d.clasificacionDet.claDetEquipoId,
            position: d.posicion,
            team: this.equipos[d.clasificacionDet.claDetEquipoId] || `Equipo ${d.clasificacionDet.claDetEquipoId}`,
            pts: d.clasificacionDet.claDetPuntos ?? 0,
            j: d.clasificacionDet.claDetJuegos ?? 0,
            g: d.clasificacionDet.claDetGanados ?? 0,
            e: d.clasificacionDet.claDetEmpates ?? 0,
            p: d.clasificacionDet.claDetPerdidos ?? 0,
            gf: d.clasificacionDet.claDetGolesFavor ?? 0,
            gc: d.clasificacionDet.claDetGolesContra ?? 0,
            dif: d.clasificacionDet.claDetDiferenciaPuntos ?? 0
          }));
  
        let lastPosition = this.allTeamsDataSource.length;
  
        equiposFiltrados.forEach((equipo: Equipo) => {
          if (!clasificacionEquiposIds.includes(equipo.id)) {
            lastPosition++;
            this.allTeamsDataSource.push({
              id: equipo.id,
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
  
        this.updatePhaseData();
      });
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

