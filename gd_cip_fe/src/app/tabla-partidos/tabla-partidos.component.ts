import { Component, OnInit } from '@angular/core';
import { PartidosService } from '../services/partidos.service';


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

export class TablaPartidosComponent implements OnInit {
  matches: Match[] = [];
  phaseSelected = false;

  constructor(private partidosService: PartidosService) { }

  ngOnInit(): void {
    this.loadMatches();
   }

   loadMatches(): void {
    this.partidosService.getPartidos().subscribe(data => {
      console.log(data);
      /* console.log(data.map(item => item.equipoId1));
      console.log(data.map(item => item.equipoId1.nombre));
      this.matches = data.map(item => ({
        team1: item.equipoId1.nombre,
        team1Icon: '', // Puedes asignar la URL del icono si está disponible
        score1: 0, // Ajusta esto según los datos recibidos
        team2: item.equipoId2.nombre,
        team2Icon: '', // Puedes asignar la URL del icono si está disponible
        score2: 0, // Ajusta esto según los datos recibidos
        group: 'Grupo X', // Ajusta esto según los datos recibidos
        status: item.tipoResultado
      })); */
    });
  } 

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
