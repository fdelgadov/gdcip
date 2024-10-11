import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';
import { ClasificacionService } from '../services/clasificacion.service';
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';

@Component({
  selector: 'app-clasificacion-voley',
  templateUrl: './clasificacion-voley.component.html',
  styleUrls: ['./clasificacion-voley.component.css']
})
export class ClasificacionVoleyComponent {

  selectedView: string = 'admin';
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'p', 'f', 'c', 'ds', 'dp'];
  isGrouped: boolean = false;
  selectedPhase: string = '1';

  groups: { name: string, teams: any[] }[] = [];//por grupos
  allTeamsDataSource: any[] = [];//array de todos los equipos
  semiFinalMatches: { team1: string; team2: string; }[] = [];
  finalMatch: { team1: string; team2: string; } = { team1: '', team2: '' };
  equipos: { [key: number]: string } = {}; //tabla equipos



  constructor(
    public dialog: MatDialog, 
    private clasificacionService: ClasificacionService, 
    private router: Router,
    private gs: GlobalService) 
  {}

  ngOnInit(): void {
    this.loadClasificacionData()
    this.gs.updatePartido$.subscribe(() => {
      this.loadClasificacionData();
    })
  }
  //Carga datos de clasificacion
  loadClasificacionData(): void {
    console.log("Cargando clasificacion")
    this.clasificacionService.getAllEquipos().subscribe(equiposData => {
      this.equipos = equiposData.reduce((acc, equipo) => {
        acc[equipo.id] = equipo.nombre;
        return acc;
      }, {});
      //displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'p', 'f', 'c', 'ds', 'dp'];

      this.clasificacionService.getClasificacionData().subscribe(data => {
        this.allTeamsDataSource = data.detalle.map(d => ({
          id: d.clasificacionDet.claDetEquipoId,
          position: d.posicion,
          team: this.equipos[d.clasificacionDet.claDetEquipoId] || `Equipo ${d.clasificacionDet.claDetEquipoId}`,
          pts: d.clasificacionDet.claDetPuntos ?? 0, //PUNTOS
          j: d.clasificacionDet.claDetJuegos ?? 0,  //
          g: d.clasificacionDet.claDetGanados ?? 0,
          p: d.clasificacionDet.claDetPerdidos ?? 0,
          f: d.clasificacionDet.claDetGolesFavor ?? 0,
          c: d.clasificacionDet.claDetGolesContra ?? 0,
          ds: d.clasificacionDet.claDetEmpates ?? 0,//Diferencia de sets
          dp: d.clasificacionDet.claDetDiferenciaGoles ?? 0//Diferencia de puntos
        }));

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
