import { Component } from '@angular/core';

@Component({
  selector: 'app-editar-resultado',
  templateUrl: './editar-resultado.component.html',
  styleUrls: ['./editar-resultado.component.css']
})
export class EditarResultadoComponent {
  // Datos para los equipos
  equipo1 = {
    nombre: 'Equipo 1',
    goles: [],
    tarjetasAmarillas: [],
    tarjetasRojas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    portero: [],
    jugadasDelPartido: []
  };

  equipo2 = {
    nombre: 'Equipo 2',
    goles: [],
    tarjetasAmarillas: [],
    tarjetasRojas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    portero: [],
    jugadasDelPartido: []
  };

  // Estado del partido
  selectedStatus = 'No Finalizado';
  marcador = {
    equipo1: 0,
    equipo2: 0
  };

  // Métodos para manejar cambios
  actualizarGoles(equipo: number, goles: string[]) {

  }

  actualizarTarjetasAmarillas(equipo: number, tarjetas: string[]) {

  }

  actualizarTarjetasRojas(equipo: number, tarjetas: string[]) {

  }

  actualizarFaltas(equipo: number, faltas: string[]) {

  }

  actualizarAlineacion(equipo: number, alineacion: string[]) {

  }

  actualizarSustituciones(equipo: number, sustituciones: string[]) {

  }

  actualizarGolEnContra(equipo: number, golEnContra: string[]) {

  }

  actualizarPortero(equipo: number, portero: string[]) {

  }

  actualizarJugadasDelPartido(equipo: number, jugadas: string[]) {

  }

  // Método para cambiar el estado del partido
  cambiarEstadoPartido(estado: string) {
    this.selectedStatus = estado;
  }
}
