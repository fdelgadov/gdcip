import { Component, OnInit, ViewChild } from '@angular/core';
import { GlobalService } from '../services/global.service';
import { PartidosVolleyService, VoleyMatchDTO } from '../services/partidos-volley.service';
import { ConfirmationComponent } from '../confirmation/confirmation.component';

import * as moment from 'moment';

declare var bootstrap : any;

@Component({
  selector: 'app-tabla-partidos-voley',
  templateUrl: './tabla-partidos-voley.component.html',
  styleUrls: ['./tabla-partidos-voley.component.css']
})
export class TablaPartidosVoleyComponent implements OnInit {
  selectedDate: string = moment().format('YYYY-MM-DD');
  matchDates: { fecha: string, partidos: VoleyMatchDTO[] }[] = [];
  matches: VoleyMatchDTO[] = [];

  @ViewChild('confirmation') confirmation!: ConfirmationComponent;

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
      console.log(data);
      this.matches = data
      this.matchDates = this.groupMatchesByDate(this.matches);
      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : moment().format('YYYY-MM-DD');
      this.filterMatchesByDate();
    })
  }

  // Agrupa los partidos por fecha
  groupMatchesByDate(data: VoleyMatchDTO[]): { fecha: string, partidos: VoleyMatchDTO[] }[] {
    const matchesByDate: { [key: string]: VoleyMatchDTO[] } = {};
    
    data.forEach((item) => {
      const fecha = moment(item.fecha).format('YYYY-MM-DD');
      if (!matchesByDate[fecha]) {
        matchesByDate[fecha] = [];
      }
      matchesByDate[fecha].push(item);
    });

    return Object.keys(matchesByDate).map((fecha) => ({
      fecha,
      partidos: matchesByDate[fecha],
    }));
  }

  // Maneja el cambio en el input de tipo date para modificar la fecha de los partidos
  onDateChange(event: any): void {
    const newDate = event.target.value;
    this.selectedDate = newDate;
    this.filterMatchesByDate();
  }

  // Maneja el cambio en el select y actualiza la lista de partidos
  onDateSelectChange(event: any): void {
    this.selectedDate = event.target.value;
    this.filterMatchesByDate();
  }

  // Filtra los partidos mostrados según la fecha seleccionada
  private filterMatchesByDate(): void {
    this.matches = this.matchDates.find((date) => date.fecha === this.selectedDate)?.partidos || [];
  }

  // Remueve la fecha seleccionada y los partidos asociados
  removeFecha(fechaSeleccionada: string): void {
    const index = this.matchDates.findIndex((date) => date.fecha === fechaSeleccionada);

    if (index < 0) {
      console.error('Fecha no encontrada o no hay fechas para eliminar.');
      return;
    }

    const confirmation = window.confirm(`¿Estás seguro de que deseas eliminar la fecha ${fechaSeleccionada} y todos los partidos asociados?`);
    if (confirmation) {
      const partidosIds = this.matchDates[index].partidos
        .map(partido => partido.id)
        .filter(id => id !== undefined);

      if (partidosIds.length === 0) {
        console.error('No hay partidos con ID válido para eliminar.');
        return;
      }

      partidosIds.forEach((partidoId) => {
        this.pvs.deleteById(partidoId as number).subscribe(
          () => {
            console.log(`Partido con ID ${partidoId} eliminado.`);
            this.matchDates.splice(index, 1);
            this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : '';
            this.filterMatchesByDate();
          },
          (error) => {
            console.error(`Error eliminando partido con ID ${partidoId}:`, error);
          }
        );
      });
    }
    this.confirmation.show();
  }

  // Agregar un nuevo partido
  addMatch(): void {
    const newMatch: VoleyMatchDTO =   {
      id: 0,
      fecha: this.selectedDate,
      equipo1Nombre: 'Equipo 1',
      equipo2Nombre: 'Equipo 2',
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
      campeonatoId: 3,  // ID del campeonato a ajustar según sea necesario
      estado: 'PREPARACION',
      equipo1Id: 0,
      equipo2Id: 0,
    };

    this.pvs.save(newMatch).subscribe(
      (response) => {
        const match: VoleyMatchDTO = { ...newMatch, id: response.id };
        const selectedDateMatches = this.matchDates.find((date) => date.fecha === this.selectedDate);

        if (selectedDateMatches) {
          selectedDateMatches.partidos.push(match);
        } else {
          this.matchDates.push({
            fecha: this.selectedDate,
            partidos: [match],
          });
        }

        this.selectedDate = newMatch.fecha;
      },
      (error) => {
        console.error('Error al agregar partido:', error);
      }
    );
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
