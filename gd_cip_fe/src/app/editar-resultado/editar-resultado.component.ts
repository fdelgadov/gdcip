import { Component } from '@angular/core';

@Component({
  selector: 'app-editar-resultado',
  templateUrl: './editar-resultado.component.html',
  styleUrls: ['./editar-resultado.component.css']
})
export class EditarResultadoComponent {
  equipo1 = {
    nombre: 'Equipo 1',
    goles: [],
    tarjetas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    asistencias: []
  };

  equipo2 = {
    nombre: 'Equipo 2',
    goles: [],
    tarjetas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    asistencias: []
  };

  selectedStatus = 'No Finalizado';
  marcador = {
    equipo1: 0,
    equipo2: 0
  };

  incrementScore(equipo: 'equipo1' | 'equipo2') {
    this.marcador[equipo]++;
  }

  decrementScore(equipo: 'equipo1' | 'equipo2') {
    if (this.marcador[equipo] > 0) {
      this.marcador[equipo]--;
    }
  }
}
