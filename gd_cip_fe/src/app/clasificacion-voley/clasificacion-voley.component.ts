import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';//
import { ClasificacionService } from '../services/clasificacion.service';//Por ahora usa el servicio de futbol
import { Router } from '@angular/router';
import { GlobalService } from '../services/global.service';
import { Campeonato } from '../services/campeonato.service';

@Component({
  selector: 'app-clasificacion-voley',
  templateUrl: './clasificacion-voley.component.html',
  styleUrls: ['./clasificacion-voley.component.css']
})
export class ClasificacionVoleyComponent {

  @Input() campeonato!: Campeonato

  selectedView: string = 'admin';
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'p', 'f', 'c', 'ds', 'dp'];
  isGrouped: boolean = false;
  selectedPhase: string = '1';
  selectedCampeonatoId: number = 1;//para el filtrado por campeonato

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
    /*this.gs.campeonatoSelected$.subscribe(idCampeonato =>{
      if (idCampeonato !== -1) { 
        this.selectedCampeonatoId = idCampeonato; 
        this.loadClasificacionData(); 
      }
    });*/
    this.selectedCampeonatoId = this.campeonato.id;
    this.loadClasificacionData()
    this.gs.updatePartido$.subscribe(() => {
      this.loadClasificacionData();
    })
  }
  //Carga datos de clasificacion
  loadClasificacionData(): void {
    console.log("Cargando clasificacion",  this.selectedCampeonatoId)

    this.clasificacionService.getAllEquipos().subscribe(equiposData => {
      const equiposFiltrados = equiposData.filter(e => e.campeonatoId === this.selectedCampeonatoId);
      
      this.equipos = equiposData.reduce((acc, equipo) => {
        acc[equipo.id] = equipo.nombre;
        return acc;
      }, {});
      this.clasificacionService.getClasificacionData(this.selectedCampeonatoId).subscribe(data => {
        
        // Asignar el claCabId correctamente
        data.cabecera.claCabId = this.selectedCampeonatoId;
  
        data.detalle.forEach(detalle => {
          detalle.clasificacionDet.claDetCabeceraId = this.selectedCampeonatoId;
        });

        const clasificacionEquiposIds = data.detalle.map(d => d.clasificacionDet.claDetEquipoId);

        this.allTeamsDataSource = data.detalle
        .filter(d => equiposFiltrados.some(e => e.id === d.clasificacionDet.claDetEquipoId))
        .map(d => ({
          id: d.clasificacionDet.claDetEquipoId,
          position: d.posicion,
          team: this.equipos[d.clasificacionDet.claDetEquipoId] || `Equipo ${d.clasificacionDet.claDetEquipoId}`,
          pts: d.clasificacionDet.claDetPuntos ?? 0, 
          j: d.clasificacionDet.claDetJuegos ?? 0,  
          g: d.clasificacionDet.claDetGanados ?? 0,
          p: d.clasificacionDet.claDetPerdidos ?? 0,
          f: d.clasificacionDet.claDetGolesFavor ?? 0,
          c: d.clasificacionDet.claDetGolesContra ?? 0,
          ds: d.clasificacionDet.claDetEmpates ?? 0,//Diferencia de sets
          dp: d.clasificacionDet.claDetDiferenciaPuntos ?? 0//Diferencia de puntos
        }));

        let lastPosition = this.allTeamsDataSource.length;
  
        equiposFiltrados.forEach(equipo => {
          if (!clasificacionEquiposIds.includes(equipo.id)) {
            lastPosition++;
            this.allTeamsDataSource.push({
              id: equipo.id,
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
