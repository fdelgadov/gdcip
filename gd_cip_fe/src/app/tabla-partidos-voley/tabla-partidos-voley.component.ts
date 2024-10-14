import { Component, OnInit } from '@angular/core';
import { GlobalService } from '../services/global.service';
import { PartidosVolleyService, VoleyMatchDTO } from '../services/partidos-volley.service';
import { Partido } from '../services/equipo-vista.service';

declare var bootstrap : any;

@Component({
  selector: 'app-tabla-partidos-voley',
  templateUrl: './tabla-partidos-voley.component.html',
  styleUrls: ['./tabla-partidos-voley.component.css']
})
export class TablaPartidosVoleyComponent implements OnInit {
  selectedDate: string = '';
  matchDates: any[] = [];
  matches: any[] = [
    {
      id: 1,
      fecha: '3/4/2023',
      puntaje11: 25,
      puntaje12: 2,
      puntaje21: 25,
      puntaje22: 3,
      puntaje31: 10,
      puntaje32: 25,
      puntaje41: 0,  // Sin cuarto set
      puntaje42: 0,
      puntaje51: 0,  // Sin quinto set
      puntaje52: 0,
      campeonatoId: 3,
      estado: 'Finalizado',
      equipo1Id: 1,
      equipo2Id: 2,
      equipo1Nombre: 'Proyecto de ing de software',  // Agregamos los nombres de los equipos para que sean fáciles de mostrar
      equipo2Nombre: 'Facha',
      equipo1Logo: 'assets/team1.png',
      equipo2Logo: 'assets/team2.png'
    },
    {
      id: 2,
      fecha: '4/4/2023',
      puntaje11: 25,
      puntaje12: 23,
      puntaje21: 27,
      puntaje22: 21,
      puntaje31: 14,
      puntaje32: 25,
      puntaje41: 21,
      puntaje42: 25,
      puntaje51: 21,
      puntaje52: 25,
      campeonatoId: 3,
      estado: 'En Vivo',
      equipo1Id: 3,
      equipo2Id: 4,
      equipo1Nombre: 'Programacion de sistemas',
      equipo2Nombre: 'Metodos',
      equipo1Logo: 'assets/team3.png',
      equipo2Logo: 'assets/team4.png'
    },
    {
      id: 3,
      fecha: '5/4/2023',
      puntaje11: 0,
      puntaje12: 0,
      puntaje21: 0,
      puntaje22: 0,
      puntaje31: 0,
      puntaje32: 0,
      puntaje41: 0,
      puntaje42: 0,
      puntaje51: 0,
      puntaje52: 0,
      campeonatoId: 3,
      estado: 'No Iniciado',
      equipo1Id: 5,
      equipo2Id: 6,
      equipo1Nombre: 'Requerimientos',
      equipo2Nombre: 'Arquitectura',
      equipo1Logo: 'assets/team5.png',
      equipo2Logo: 'assets/team6.png'
    }
  ];

  partidoVoleyEstado = "";

  constructor (
    private gs: GlobalService,
    private pvs: PartidosVolleyService,
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches() {
    const campeonatoId = 3
    this.pvs.findByCampeonatoId(campeonatoId).subscribe((data) => {
      this.matches = data
      this.matchDates = this.matches;
    })
  }

  onDateChange(event: any): void {
    const newDate = event.target.value;
    // Actualizar lógica para manejar los partidos según la nueva fecha seleccionada
  }

  onDateSelectChange(event: any): void {
    this.selectedDate = event.target.value;
    this.filterMatchesByDate();
  }

  private filterMatchesByDate(): void {
     // this.matches = this.matchDates.find((date) => date.fecha === this.selectedDate)?.partidos || [];
  }

  removeFecha(fechaSeleccionada: string): void {
    const index = this.matchDates.findIndex((date) => date.fecha === fechaSeleccionada);
    if (index >= 0) {
      const confirmation = window.confirm(`¿Estás seguro de que deseas eliminar la fecha ${fechaSeleccionada} y todos los partidos asociados?`);
      if (confirmation) {
        this.matchDates.splice(index, 1);
        if (this.selectedDate === fechaSeleccionada) {
          this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : '';
        }
      }
    }
  }

  addMatch(): void {
    // Implementar lógica para añadir un nuevo partido
  }

  openOptions(match: any): void {
    const modal = new bootstrap.Modal(document.getElementById('matchModal'), {
      keyboard: false,
    });
    modal.show();
    // this.editarResultadoComponent.openForEdit(match.id);
  }

  openTeamModal(): void {
    const modal = new bootstrap.Modal(document.getElementById('teamModal'), {
      keyboard: false,
    });
    modal.show();
    // this.onVistaPartidoOpen.emit();
  }
}
