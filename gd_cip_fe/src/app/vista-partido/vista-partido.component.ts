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
  namePlayer1 = "Juan A.";
  namePlayer2 = "Pedro B.";
  numPlayer = 12;
}
