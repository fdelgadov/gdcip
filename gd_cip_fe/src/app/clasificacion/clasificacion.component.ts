import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component';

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

interface Match {
  team1: string;
  team2: string;
}

@Component({
  selector: 'app-clasificacion',
  templateUrl: './clasificacion.component.html',
  styleUrls: ['./clasificacion.component.css']
})

export class ClasificacionComponent implements OnInit {
  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'e', 'p', 'gf', 'gc', 'dif'];
  isGrouped: boolean = false;
  selectedPhase: string = '1';


  groups: Group[] = [
    {
      name: 'GRUPO A',
      teams: [
        { position: 1, team: 'eq 1', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
        { position: 2, team: 'eq 2', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 }
        // agregar más equipos si es necesario
      ]
    },
    {
      name: 'GRUPO B',
      teams: [
        { position: 1, team: 'eq 3', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
        { position: 2, team: 'eq 4', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 }
        // agregar más equipos si es necesario
      ]
    }
    // agregar más grupos si es necesario
  ];

  allTeamsDataSource = [
    { position: 1, team: 'eq 1', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
    { position: 2, team: 'eq 2', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
    { position: 3, team: 'eq 3', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
    { position: 4, team: 'eq 4', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 }
    // agregar más equipos si es necesario
  ];

  semiFinalMatches: Match[] = [];
  finalMatch: Match = { team1: '', team2: '' };

  constructor(public dialog: MatDialog) {}

  ngOnInit(): void {
    this.updatePhaseData();
  }

  onPhaseChange(event: any) {
    this.selectedPhase = event.value;
    this.updatePhaseData();
  }

  toggleGroup(event: any) {
    this.isGrouped = event.checked;
  }

  openMenuCampeonato() {
    this.dialog.open(MenuCampeonatoComponent);
  }

  updatePhaseData() {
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
}



