import { Component } from '@angular/core';

@Component({
  selector: 'app-equipo-vista',
  templateUrl: './equipo-vista.component.html',
  styleUrls: ['./equipo-vista.component.css']
})
export class EquipoVistaComponent {

  selectedView: string = 'admin';

  /* Informacion del equipo*/
  team = {
    name: 'Equipo 4',
    wins: 2,
    draws: 0,
    losses: 0,
    image: '/assets/soccer-ball.jpg'
  };

  /* Informacion de jugadores*/
  players = [
    { icon: '/assets/perfil.jpg',name: 'Kevin',nrocamiseta: 10, posicion: '| Posicion A', goals: 1, matches: 2, yellowCards: 0, redCards: 0, blueCards: 0, fouls: 0, assists: 1 },
    { icon: '/assets/perfil.jpg',name: 'jsjss', goals: 1, matches: 1, yellowCards: 0, redCards: 0, blueCards: 0, fouls: 0, assists: 0 },
    { icon: '/assets/perfil.jpg',name: 'qq', goals: 1, matches: 1, yellowCards: 0, redCards: 0, blueCards: 0, fouls: 0, assists: 0 },
    { icon: '/assets/perfil.jpg',name: 'qZ', goals: 0, matches: 0, yellowCards: 0, redCards: 0, blueCards: 0, fouls: 0, assists: 0 },
    { icon: '/assets/perfil.jpg',name: 'vvv', goals: 0, matches: 0, yellowCards: 0, redCards: 0, blueCards: 0, fouls: 0, assists: 0 },
  ];

  /* Informacion del partido*/
  match = {
    team1: { icon: '/assets/team1-icon.png', score: 0 },
    team2: { icon: '/assets/team2-icon.png', score: 1 }
  };

  /* Cambio de vista entre admin y administracion*/
  onRadioChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.selectedView = inputElement.value;
  }
}
