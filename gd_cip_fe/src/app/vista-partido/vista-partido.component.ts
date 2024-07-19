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
  grupo = "G";
  playerStarE1 = "Juan";
  playerStarE2 = "Pedro";
}
