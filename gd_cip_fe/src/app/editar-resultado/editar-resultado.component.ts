import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-editar-resultado',
  templateUrl: './editar-resultado.component.html',
  styleUrls: ['./editar-resultado.component.css']
})
export class EditarResultadoComponent implements OnInit {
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

  selectedStatus = 'no-finalizado';
  marcador = {
    equipo1: 0,
    equipo2: 0
  };

  ngOnInit() {
    this.initializeStatus();
  }

  initializeStatus() {
    // Aquí puedes inicializar el estado del partido según sea necesario
  }

  incrementScore(equipo: 'equipo1' | 'equipo2') {
    this.marcador[equipo]++;
  }

  decrementScore(equipo: 'equipo1' | 'equipo2') {
    if (this.marcador[equipo] > 0) {
      this.marcador[equipo]--;
    }
  }

  onStatusChange(newStatus: string) {
    console.log('Estado del partido cambiado a:', newStatus);
  }

  guardar() {
    console.log('Marcador guardado:', this.marcador);
  }
}
