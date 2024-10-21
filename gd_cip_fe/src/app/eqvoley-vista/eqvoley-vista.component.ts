import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { ClasificacionService } from '../services/clasificacion.service';
import { EquipoVistaService } from '../services/equipo-vista.service';
import { PartidosService } from 'src/app/services/partidos.service';
import { group } from '@angular/animations';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-eqvoley-vista',
  templateUrl: './eqvoley-vista.component.html',
  styleUrls: ['./eqvoley-vista.component.css']
})
export class EqvoleyVistaComponent {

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
    image: '/assets/team1-icon-voley.png'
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
      this.team.draws = selectedTeam.draws;//
      this.team.wins = selectedTeam.wins;
      this.team.losses = selectedTeam.loses;
    }
  }

  loadJugadorData(): void {
    const selectedTeam = this.clasificacionService.getSelectedTeam();
    if (selectedTeam) {
      const faseId=1;
      const equipoId = selectedTeam.id; // Id del equipo con el que está relacionado
  
      // Obtener todos los jugadores
      this.equipoVistaService.getJugadoresData().subscribe((allJugadores) => {
        // Filtrar los jugadores que pertenecen al equipo seleccionado
        console.log('Todos los jugadores:', allJugadores);
        const jugadoresEquipo = allJugadores.filter(jugador => jugador.equipoID === equipoId);
        console.log('Jugadores del equipo seleccionado:', jugadoresEquipo);
        if (jugadoresEquipo.length === 0) {
          this.players = [];
          return;
        }
  
        // Hacemos las solicitudes para obtener los nombres de los jugadores
        const jugadorObservables = jugadoresEquipo.map(jugador => this.equipoVistaService.getJugadorById(jugador.id));
  
        // Con forkJoin esperamos a que todas las solicitudes terminen
        forkJoin(jugadorObservables).subscribe(jugadoresData => {
          this.players = jugadoresEquipo.map((jugadorEquipo, index) => {
            const jugadorData = jugadoresData.find(j => j.id === jugadorEquipo.id);
            return {
              id: jugadorEquipo.id,
              icon: '/assets/perfil.jpg',
              name: jugadorData ? jugadorData.name : 'Desconocido',
              nrocamiseta: jugadorData ? jugadorData.number : '',
              posicion: jugadorData ? `|${jugadorData.position}` : '',
              goals: 0,
              matches: 0,
              yellowCards: 0,
              redCards: 0,
              blueCards: 0,
              fouls: 0,
              assists: 0
            };
          });
  
          // Obtener los datos del partido para actualizar los datos adicionales de cada jugador
          this.equipoVistaService.getPartidoData(faseId, equipoId).subscribe((data) => {
            this.players.forEach(player => {
              player.goals = data.goles.filter(gol => gol.jugadorId === player.id).length;
              player.matches = data.jugadasPartido.filter(jugadas => jugadas.jugadorId === player.id).length;
              player.yellowCards = data.tarjetasAmarillas.filter(tarjeta => tarjeta.jugadorId === player.id).length;
              player.redCards = data.tarjetasRojas.filter(tarjeta => tarjeta.jugadorId === player.id).length;
              player.blueCards = data.tarjetasAzules.filter(tarjeta => tarjeta.jugadorId === player.id).length;
              player.fouls = data.faltas.filter(falta => falta.jugadorId === player.id).length;
              player.assists = data.goles.filter(gol => gol.asistenciaId === player.id).length;
            });
          });
        });
      });
    }
  }
  
  
  //Filtramos los partidos en relacion al nombre del equipo
  loadPartidoData(): void {
    const selectedTeam = this.clasificacionService.getSelectedTeam();
    if (selectedTeam) {
      const equipoNombre = selectedTeam.name;
      this.equipoVistaService.getAllPartidos().subscribe((data: any[]) => {
        this.matches = data
          .filter(match =>
            match.equipo1 && match.equipo2 &&
            (match.equipo1.nombre === equipoNombre || match.equipo2.nombre === equipoNombre),
          )
          .map(match => ({
            ...match,
            equipo1:match.equipo1 ? {
              ...match.equipo1,
              icon1: '/assets/team1-icon-voley.png' 
            }: {},
            equipo2: match.equipo2 ?{
              ...match.equipo2,
              icon2: '/assets/team2-icon-voley.png'
            }: {}
  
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
