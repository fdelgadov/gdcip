import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { ClasificacionService } from '../services/clasificacion.service';
import { EquipoVistaService } from '../services/equipo-vista.service';
import { group } from '@angular/animations';

@Component({
  selector: 'app-equipo-vista',
  templateUrl: './equipo-vista.component.html',
  styleUrls: ['./equipo-vista.component.css']
})
export class EquipoVistaComponent {

  constructor(
    private clasificacionService: ClasificacionService,
    private location: Location,
    private equipoVistaService: EquipoVistaService
  ) {}
  selectedView: string = 'admin';

  /* Estrcutura de los datos del equipo*/
  team = {
    name: '',
    wins: 0,
    draws: 0,
    losses: 0,
    image: '/assets/soccer-ball.jpg'
  };

  /* Informacion de la tabla jugadores, los valores de nombre, nro de camiseta, posicion.*/
  /*goles se obtiene al momento de actualizar los goles en Editar Resultado o cuaod se el asigna un gol*/
  /*Las tarjetas, jugadas, faltas se obtiene al editar resultado de partido*/

  players: any[] = [];

  /* Informacion del partido, donde solo se lista los partidos que tiene el equipo seleccionado*/
  /* Pienso que tiene la misma estructura del tabla partidos de Julio, Solo seria ponerle un filtro*/
  
  match = {
    team1: { name1:'Equipo 4',icon1: '/assets/team1-icon.png', score1: 0 },
    team2: { name2:'Equipo 2',icon2: '/assets/team2-icon.png', score2: 1 },
    state:'No Realizado',
  };



  ngOnInit(): void {
    this.loadEquipoData();
    this.loadJugadorData();
  }

  loadEquipoData():void{
    const selectedTeam = this.clasificacionService.getSelectedTeam();
    if (selectedTeam) {
      this.team.name = selectedTeam.name;
      this.team.wins = selectedTeam.wins;
      this.team.draws = selectedTeam.draws;
      this.team.losses = selectedTeam.loses;
    }
  }

  loadJugadorData():void{
    const selectedTeam = this.clasificacionService.getSelectedTeam();//Obtiene es id del equipo
    if(selectedTeam){
      const partidoId = 1; // Sollo asumimos esto, es decir que solo va a aparecer este partido
      const equipoId = selectedTeam.id; //Id del equipo con el que esta relacionado
      //const equipoId = 1;

      this.equipoVistaService.getPartidoData(partidoId, equipoId).subscribe((data) => {
        // Datos recibidos y guardados en players
        this.players = data.alineacion.map(jugador => ({
          //Tengo que llamar a la informacion relacionada a la tabla jugador
          icon: '/assets/perfil.jpg', 
          name: `Jugador ${jugador.id}`,//Obtiene el id de partido detalle, pero no de jugador
          nrocamiseta: jugador.numero, //
          posicion: '| Posición', 

          goals: data.goles.filter(gol => gol.jugadorId === jugador.jugadorId).length,
          matches: data.jugadasPartido.filter(jugadas =>jugadas.jugadorId=== jugador.jugadorId).length, 
          yellowCards: data.tarjetasAmarillas.filter(tarjeta => tarjeta.jugadorId === jugador.jugadorId).length,
          redCards: data.tarjetasRojas.filter(tarjeta => tarjeta.jugadorId === jugador.jugadorId).length,
          blueCards: data.tarjetasAzules.filter(tarjeta => tarjeta.jugadorId === jugador.jugadorId).length,
          fouls: data.faltas.filter(falta => falta.jugadorId === jugador.jugadorId).length,
          assists: data.goles.filter(gol => gol.asistenciaId === jugador.jugadorId).length
        }));
      });
    }
  }

  loadPartidoData(){

  }
  //boton para regresar, debe mejorarse.
  goBack(): void{
    this.location.back();
  }
  

  /* Cambio de vista entre admin y administracion*/
  onRadioChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.selectedView = inputElement.value;
  }
}
