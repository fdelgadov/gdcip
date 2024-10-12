import { Component, OnInit } from '@angular/core';
import { GlobalService } from '../services/global.service';

declare var bootstrap : any;

@Component({
  selector: 'app-tabla-partidos-voley',
  templateUrl: './tabla-partidos-voley.component.html',
  styleUrls: ['./tabla-partidos-voley.component.css']
})
export class TablaPartidosVoleyComponent implements OnInit {
  selectedDate: string = '';
  matchDates: any[] = [];
  matches = [
    {
      status: 'Finalizado',
      team1: {
        name: 'Proyecto de ing de software',
        logo: 'assets/team1.png', // Ruta de imagen del equipo
        sets: [
          { score: 25, winner: true },
          { score: 25, winner: true },
          { score: 10, winner: false }
        ]
      },
      team2: {
        name: 'facha',
        logo: 'assets/team2.png', // Ruta de imagen del equipo
        sets: [
          { score: 2, winner: false },
          { score: 3, winner: false },
          { score: 25, winner: true }
        ]
      }
    },
    {
      status: 'En Vivo',
      team1: {
        name: 'Programacion de sistemas',
        logo: 'assets/team3.png',
        sets: [
          { score: 25, winner: true },
          { score: 27, winner: true },
          { score: 14, winner: false },
          { score: 21, winner: false },
          { score: 21, winner: false }
        ]
      },
      team2: {
        name: 'Metodos',
        logo: 'assets/team4.png',
        sets: [
          { score: 23, winner: false },
          { score: 21, winner: false },
          { score: 25, winner: true },
          { score: 25, winner: true },
          { score: 25, winner: true }
        ]
      }
    },
    {
      status: 'No Iniciado',
      team1: {
        name: 'Requerimientos',
        logo: 'assets/team5.png',
        sets: [
          { score: 0, winner: false},
        ]
      },
      team2: {
        name: 'Arquitectura',
        logo: 'assets/team6.png',
        sets: [
          { score: 0, winner: false },
        ]
      }
    }
  ];

  partidoVoleyEstado = "";

  constructor (
    private gs: GlobalService
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches() {
    this.matchDates = this.matches;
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
