import { Component, OnInit } from '@angular/core';

declare var bootstrap: any;

interface Match {
  team1: string;
  team1Icon?: string;
  score1: number;
  team2: string;
  team2Icon?: string;
  score2: number;
  group: string;
  status: string;
}

@Component({
  selector: 'app-tabla-partidos',
  templateUrl: './tabla-partidos.component.html',
  styleUrls: ['./tabla-partidos.component.css']
})

export class TablaPartidosComponent {
  matches: Match[] = [];
  phaseSelected = false;

  constructor() { }

  ngOnInit(): void { }

  generateMatches(): void {
    const newMatch: Match = {
      team1: 'Equipo 1',
      team1Icon: '', // Coloca la URL del icono del equipo o déjalo vacío
      score1: 0,
      team2: 'Equipo 2',
      team2Icon: '', // Coloca la URL del icono del equipo o déjalo vacío
      score2: 0,
      group: 'Grupo X',
      status: 'No Finalizado'
    };
    this.matches.push(newMatch);
  }
  
  addDate(): void {
    this.phaseSelected = true;
  }

  openOptions(match: any) {
    const modalElement = document.getElementById('matchModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }

  openTeamModal() {
    const modalElement = document.getElementById('teamModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }
}
