import { Component, OnInit } from '@angular/core';
import { PartidosService } from '../services/partidos.service';
import { PlayerService } from '../services/player.service';
import { GlobalService } from '../services/global.service';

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

  //mejorJugador: string | null = null;
  mejorJugadorId: number | null = null;
  allPlayers: any[] = [];

  selectedStatus = ""
  marcador = {
    equipo1: 0,
    equipo2: 0
  };

  estado = this.gs.partidoFutbolEstado
  equipo1Id = -1
  equipo2Id = -1

  constructor(
    private partidoService: PartidosService,
    private playerService: PlayerService,
    private gs: GlobalService,
  ) { }

  ngOnInit() {
    this.loadPartido(this.gs.partidoId);
    this.loadAllPlayers();
  }

  loadAllPlayers() {
    /* Julio
    this.allPlayers = [
      ...this.equipo1.alineacion,
      ...this.equipo2.alineacion
    ];
    this.playerService.getPlayers().subscribe(players => {
      this.allPlayers = players;
    });
    */
    this.playerService.getPlayers().subscribe(players => {
      this.gs.updateJugadores(players)
      console.log("GS jugadores", players)
    })
  }

  loadPartido(partidoId: number) {
    this.selectedStatus = this.gs.partidoFutbolDTO.tipoResultado
    this.equipo1Id = this.gs.partidoFutbolDTO.equipo1Id
    this.equipo2Id = this.gs.partidoFutbolDTO.equipo2Id

    console.log(partidoId)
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
      id: this.gs.partidoId,
      faseId: 1,
      equipo1Id: this.gs.partidoFutbolDTO.equipo1Id,
      equipo2Id: this.gs.partidoFutbolDTO.equipo2Id,
      fecha: this.gs.partidoFutbolDTO.fecha,
      /* Cambios de JULIO
      equipo1: this.equipo1,
      equipo2: this.equipo2,
      fecha: new Date().toISOString().split('T')[0], // Reemplazar con la fecha
      */
      tipoResultado: this.selectedStatus,
      marcadorEquipo1: this.marcador.equipo1,
      marcadorEquipo2: this.marcador.equipo2,
      mejorJugadorId: this.mejorJugadorId
    };

    this.partidoService.savePartido(1, partido).subscribe(response => {
      console.log('Marcador guardado:', response);
    });

    const detallePartido = {
      goles: this.getNuevosGoles(),
      tarjetasAmarillas: [
        ...this.equipo1.tarjetas.filter((tarjeta: { color: number; }) => tarjeta.color === 1), 
        ...this.equipo2.tarjetas.filter((tarjeta: { color: number; }) => tarjeta.color === 1)
      ],
      tarjetasRojas: [
        ...this.equipo1.tarjetas.filter((tarjeta: { color: number; }) => tarjeta.color === 2), 
        ...this.equipo2.tarjetas.filter((tarjeta: { color: number; }) => tarjeta.color === 2)
      ],
      tarjetasAzules: [
        ...this.equipo1.tarjetas.filter((tarjeta: { color: number; }) => tarjeta.color === 3), 
        ...this.equipo2.tarjetas.filter((tarjeta: { color: number; }) => tarjeta.color === 3)
      ],
      faltas: [
        ...this.equipo1.faltas,
        ...this.equipo2.faltas
      ],
      alineacion: [
        ...this.equipo1.alineacion,
        ...this.equipo2.alineacion
      ],
      sustituciones: [
        ...this.equipo1.sustituciones,
        ...this.equipo2.sustituciones
      ],
      golesContra: [
        ...this.equipo1.golEnContra,
        ...this.equipo2.golEnContra
      ],
      portero: [

      ],
      jugadasPartido: [

      ]
    }

    this.partidoService.savePartidoDet(detallePartido).subscribe((data) => {
      console.log("Detalles guardados", data)
    })
  }

  getNuevosGoles() {
    const nuevos_goles = [
      ...this.equipo1.goles,
      ...this.equipo2.goles
    ]
    console.log("Nuevos goles", nuevos_goles)

    return nuevos_goles
  }
}
