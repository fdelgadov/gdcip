import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';
import { ClasificacionService } from '../services/clasificacion.service';

interface Team {
  position: number;
  team: string;
  pts: number;
  j: number;
  g: number;
  e: number;
  p: number;
  gf: number;
  gc: number;
  dif: number;
}

interface Group {
  name: string;
  teams: Team[];
}

interface ClasificacionData {
  groups: Group[];
  allTeamsDataSource: Team[];
}

@Component({
  selector: 'app-clasificacion',
  templateUrl: './clasificacion.component.html',
  styleUrls: ['./clasificacion.component.css']
})
export class ClasificacionComponent implements OnInit {

  selectedView: string = 'admin';
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'e', 'p', 'gf', 'gc', 'dif'];
  isGrouped: boolean = false;
  selectedPhase: string = '1';

  groups: Group[] = [];
  allTeamsDataSource: Team[] = [];

  semiFinalMatches: { team1: string; team2: string; }[] = [];
  finalMatch: { team1: string; team2: string; } = { team1: '', team2: '' };

  constructor(public dialog: MatDialog, private clasificacionService: ClasificacionService) {}

  ngOnInit(): void {
    this.loadClasificacionData();
  }

  loadClasificacionData(): void {
    this.clasificacionService.getClasificacionData().subscribe(data => {
      this.groups = data.groups;
      this.allTeamsDataSource = data.allTeamsDataSource;
      this.updatePhaseData();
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

  updatePhaseData(): void {
    if (this.selectedPhase === '2') {
      const topTeams = this.groups.map(group => group.teams[0].team);
      this.semiFinalMatches = [
        { team1: topTeams[0], team2: topTeams[1] },
        { team1: topTeams[2], team2: topTeams[3] }
      ];
      this.finalMatch = { team1: '', team2: '' };
    }
  }

  onRowClick(row: Team): void {
    console.log('Fila clickeada:', row);
  }

  onRadioChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.selectedView = inputElement.value;
  }
}
