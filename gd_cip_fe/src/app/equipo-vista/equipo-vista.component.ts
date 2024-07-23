import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { ClasificacionService } from '../services/clasificacion.service';
import { EquipoVistaService } from '../services/equipo-vista.service';
import { PartidosService } from 'src/app/services/partidos.service';
import { group } from '@angular/animations';
import { forkJoin } from 'rxjs';


@Component({
  selector: 'app-equipo-vista',
  templateUrl: './equipo-vista.component.html',
  styleUrls: ['./equipo-vista.component.css']
})
export class EquipoVistaComponent {

  constructor(
    private clasificacionService: ClasificacionService,
    private location: Location,
    private equipoVistaService: EquipoVistaService,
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
  
  matches: any[] = [];
 /* matches = [
    {
      equipo1: {
        nombre: 'Equipo 1',
        icon1: '/assets/team1-icon.png'
      },
      equipo2: {
        nombre: 'Equipo 2',
        icon2: '/assets/team2-icon.png'
      },
      marcadorEquipo1: 0,
      marcadorEquipo2: 0,
      tipoResultado: 'Finalizado'
    },
    {
      equipo1: {
        nombre: 'Equipo 3',
        icon1: '/assets/team1-icon.png'
      },
      equipo2: {
        nombre: 'Equipo 1',
        icon2: '/assets/team2-icon.png'
      },
      marcadorEquipo1: 1,
      marcadorEquipo2: 1,
      tipoResultado: 'En vivo'
    },

    {
      equipo1: {
        nombre: 'Equipo 1',
        icon1: '/assets/team1-icon.png'
      },
      equipo2: {
        nombre: 'Equipo 4',
        icon2: '/assets/team2-icon.png'
      },
      marcadorEquipo1: 1,
      marcadorEquipo2: 0,
      tipoResultado: 'No Realizado'
    }
  ];*/


  ngOnInit(): void {
    this.loadEquipoData();
    this.loadJugadorData();
    this.loadPartidoData();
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

  loadJugadorData(): void {
    const selectedTeam = this.clasificacionService.getSelectedTeam(); // Obtiene el id del equipo
    if (selectedTeam) {
      const partidoId = 1; // Suponemos esto, es decir, que solo va a aparecer este partido
      const equipoId = selectedTeam.id; // Id del equipo con el que está relacionado
  
      this.equipoVistaService.getPartidoData(partidoId, equipoId).subscribe((data) => {
        // Recibimos los datos del partido
        const jugadores = data.alineacion.map(jugador => jugador.jugadorId);
  
        // Hacemos las solicitudes para obtener los nombres de los jugadores
        const jugadorObservables = jugadores.map(id => this.equipoVistaService.getJugadorById(id));
  
        //conforjoing espero a las solicitudes que terminen
        forkJoin(jugadorObservables).subscribe(jugadoresData => {
          this.players = data.alineacion.map((jugador, index) => ({
            icon: '/assets/perfil.jpg',
            name: jugadoresData[index].name, // Aquí utilizamos el nombre del jugador
            nrocamiseta: jugadoresData[index].number,
            posicion: `| ${jugadoresData[index].position}`,
  
            goals: data.goles.filter(gol => gol.jugadorId === jugador.jugadorId).length,
            matches: data.jugadasPartido.filter(jugadas => jugadas.jugadorId === jugador.jugadorId).length,
            yellowCards: data.tarjetasAmarillas.filter(tarjeta => tarjeta.jugadorId === jugador.jugadorId).length,
            redCards: data.tarjetasRojas.filter(tarjeta => tarjeta.jugadorId === jugador.jugadorId).length,
            blueCards: data.tarjetasAzules.filter(tarjeta => tarjeta.jugadorId === jugador.jugadorId).length,
            fouls: data.faltas.filter(falta => falta.jugadorId === jugador.jugadorId).length,
            assists: data.goles.filter(gol => gol.asistenciaId === jugador.jugadorId).length
          }));
        });
      });
    }
  }

  //Filtramos los partidos en relacion al nombre del equipo
  //Filtramos los partidos en relacion al nombre del equipo
loadPartidoData(): void {
  const selectedTeam = this.clasificacionService.getSelectedTeam();
  if (selectedTeam) {
    const equipoNombre = selectedTeam.name;
    this.equipoVistaService.getAllPartidos().subscribe((data: any[]) => {
      this.matches = data
        .filter(match =>
          match.equipo1.nombre === equipoNombre || match.equipo2.nombre === equipoNombre,
        )
        .map(match => ({
          ...match,
          equipo1: {
            ...match.equipo1,
            icon1: '/assets/team1-icon.png' // Ajusta la lógica según tus necesidades
          },
          equipo2: {
            ...match.equipo2,
            icon2: '/assets/team2-icon.png' // Ajusta la lógica según tus necesidades
          }
        }));
    });
  }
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
