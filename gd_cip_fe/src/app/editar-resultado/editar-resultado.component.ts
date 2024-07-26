import { Component, OnInit } from '@angular/core';
import { PartidosService, Partido, PartidoEquipo} from '../services/partidos.service';
import { PlayerService } from '../services/player.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-editar-resultado',
  templateUrl: './editar-resultado.component.html',
  styleUrls: ['./editar-resultado.component.css']
})
export class EditarResultadoComponent implements OnInit {
  equipo1: any = {
    nombre: 'Equipo 1',
    goles: [],
    tarjetas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    asistencias: []
  };

  equipo2: any = {
    nombre: 'Equipo 2',
    goles: [],
    tarjetas: [],
    faltas: [],
    alineacion: [],
    sustituciones: [],
    golEnContra: [],
    asistencias: []
  };

  mejorJugador: string | null = null;
  allPlayers: any[] = [];

  selectedStatus = 'no-finalizado';
  marcador = {
    equipo1: 0,
    equipo2: 0
  };

  constructor(
    private partidoService: PartidosService,
    private playerService: PlayerService,
    private router: Router
  ) { }

  ngOnInit() {
    this.loadPartido(1);
    this.loadAllPlayers();
  }

  loadAllPlayers() {
    this.allPlayers = [
      ...this.equipo1.alineacion,
      ...this.equipo2.alineacion
    ];
    this.playerService.getPlayers().subscribe(players => {
      this.allPlayers = players;
    });
  }

  loadPartido(partidoId: number) {
    this.partidoService.getPartidoEquipo(partidoId, 1).subscribe(response1 => {
      console.log('Respuesta del equipo 1:', response1);
      this.mapResponseToTeam(response1, this.equipo1);
      this.marcador.equipo1 = this.equipo1.goles.length;
    });

    this.partidoService.getPartidoEquipo(partidoId, 2).subscribe(response2 => {
      console.log('Respuesta del equipo 2:', response2);
      this.mapResponseToTeam(response2, this.equipo2);
      this.marcador.equipo2 = this.equipo2.goles.length;
    });
  }

  mapResponseToTeam(response: any, equipo: any) {
    equipo.goles = response.goles || [];
    equipo.tarjetas = [
      ...response.tarjetasAmarillas,
      ...response.tarjetasRojas,
      ...response.tarjetasAzules
    ] || [];
    equipo.faltas = response.faltas || [];
    equipo.alineacion = response.alineacion || [];
    equipo.sustituciones = response.sustituciones || [];
    equipo.golEnContra = response.golesContra || [];
    equipo.asistencias = response.asistencias || [];
    equipo.nombre = response.nombre || equipo.nombre;
  }

  incrementScore(equipo: 'equipo1' | 'equipo2') {
    this.marcador[equipo]++;
    this.updateGoles(equipo);
  }

  decrementScore(equipo: 'equipo1' | 'equipo2') {
    if (this.marcador[equipo] > 0) {
      this.marcador[equipo]--;
      this.updateGoles(equipo);
    }
  }

  updateGoles(equipo: 'equipo1' | 'equipo2') {
    const golesDiff = this.marcador[equipo] - this[equipo].goles.length;
    if (golesDiff > 0) {
      for (let i = 0; i < golesDiff; i++) {
        this[equipo].goles.push({ jugador: null }); // Añade un gol
      }
    } else {
      this[equipo].goles.splice(golesDiff); // Remueve goles
    }
  }

  onStatusChange(newStatus: string) {
    this.selectedStatus = newStatus;
    console.log('Estado del partido cambiado a:', newStatus);
  }

  guardar() {
    const partido = {
      faseId: 1,
      equipo1: this.equipo1,
      equipo2: this.equipo2,
      fecha: new Date().toISOString().split('T')[0], // Reemplazar con la fecha correcta
      tipoResultado: this.selectedStatus,
      marcadorEquipo1: this.marcador.equipo1,
      marcadorEquipo2: this.marcador.equipo2,
      mejorJugadorId: this.mejorJugador,
      id: 1 // Reemplazar con el ID correcto del partido
    };
    this.partidoService.updatePartido(partido.id, partido).subscribe(response => {
      console.log('Marcador guardado:', response);
    });
  }
  
  eliminar() {
    this.partidoService.deletePartido(1).subscribe(response => {
      console.log('Partido eliminado:', response);
      this.router.navigate(['/path-to-navigate']); // Navegar a otra ruta después de eliminar
    });
  }
}
