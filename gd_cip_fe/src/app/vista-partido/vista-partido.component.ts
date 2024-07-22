import { Component } from '@angular/core';

@Component({
  selector: 'app-vista-partido',
  templateUrl: './vista-partido.component.html',
  styleUrls: ['./vista-partido.component.css']
})

export class VistaPartidoComponent {
  nameCampeonato= "Campeonato Nuevo";
  contadorGolesEquipo1 = 1;
  contadorGolesEquipo2 = 3;
  estadoPartido = "Finalizado";
  nameTeam1 = "Team CHIP";
  nameTeam2 = "Ingeniosos";

  
  partido = [
    { estado: "En vivo"
    },
  ];

  equipo1 = [
    { nombre: 'Team CHIP'
    },
  ];

  equipo2 = [
    { nombre: 'Ingeniosos'
    },
  ];

  playersEquip1 = [
    { nombre: 'Jugador1 Equipo1', 
      numero: 10,
      goles: 1, 
      golesContra:2,
      faltas:0,
      tarj_red: 1,
      tarj_yellow: 1,
      tarj_blue: 1, 
      cambios: "salida"
    },
    { nombre: 'Jugador2 Equipo1', 
      numero: 123,
      goles: 0, 
      golesContra: 0,
      faltas:2,
      tarj_red: 0,
      tarj_yellow: 0,
      tarj_blue: 0, 
      cambios: "entrada"
    },

  ];

  playersEquip2 = [
    { nombre: 'Player1 Equipo2', 
      numero: 10,
      goles: 5, 
      faltas: 2,
      golesContra:8,
      tarj_red: 1,
      tarj_yellow: 1,
      tarj_blue: 1, 
      cambios: "salida"
    },
  ];
  
  getArray(count: number): any[] {
    return new Array(count);
  }

}
