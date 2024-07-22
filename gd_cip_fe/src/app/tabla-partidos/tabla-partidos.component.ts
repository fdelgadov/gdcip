import { Component, OnInit, Output, EventEmitter } from '@angular/core';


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
  @Output() onVistaPartidoOpen = new EventEmitter <void> (); 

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

  onVistaPartido(){
    this.onVistaPartidoOpen.emit();
  }

}
