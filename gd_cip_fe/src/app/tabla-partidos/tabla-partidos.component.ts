import { Component, OnInit } from '@angular/core';

interface Match {
  team1: string;
  score1: number;
  team2: string;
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
      score1: 0,
      team2: 'Equipo 2',
      score2: 0,
      group: 'Grupo X',
      status: 'Finalizado'
    };
    this.matches.push(newMatch);
  }
  
  addDate(): void {
    this.phaseSelected = true;
  }
}
