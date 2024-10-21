import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { GlobalService } from '../services/global.service';
import { PartidosVolleyService, VoleyMatchDTO } from '../services/partidos-volley.service';
import { ConfirmationComponent } from '../confirmation/confirmation.component';

import * as moment from 'moment';
import { Campeonato } from '../services/campeonato.service';
import { EditarResultadoVoleyComponent } from '../editar-resultado-voley/editar-resultado-voley.component';

declare var bootstrap : any;

@Component({
  selector: 'app-tabla-partidos-voley',
  templateUrl: './tabla-partidos-voley.component.html',
  styleUrls: ['./tabla-partidos-voley.component.css']
})
export class TablaPartidosVoleyComponent implements OnInit {
  @Input() campeonato!: Campeonato

  selectedDate: string = moment().format('YYYY-MM-DD');
  matchDates: { fecha: string, partidos: VoleyMatchDTO[] }[] = [];
  matches: VoleyMatchDTO[] = [];

  selectedMatch!: VoleyMatchDTO
  isEditarPartidoModalOpen = false

  @ViewChild('confirmation') confirmation!: ConfirmationComponent;
  @ViewChild(EditarResultadoVoleyComponent) editarResultadoVoley!: EditarResultadoVoleyComponent

  partidoVoleyEstado = this.gs.partidoFutbolEstado;

  constructor (
    private gs: GlobalService,
    private pvs: PartidosVolleyService,
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches() {
    const campeonatoId = this.campeonato.id
    this.pvs.findByCampeonatoId(campeonatoId).subscribe((data) => {
      console.log(data);
      this.matches = data.map((match) => {
        return {
          ...match,
          puntaje11: match.puntaje11 ?? 0,
          puntaje12: match.puntaje12 ?? 0,
          puntaje21: match.puntaje21 ?? 0,
          puntaje22: match.puntaje22 ?? 0,
          puntaje31: match.puntaje31 ?? 0,
          puntaje32: match.puntaje32 ?? 0,
          puntaje41: match.puntaje41 ?? 0,
          puntaje42: match.puntaje42 ?? 0,
          puntaje51: match.puntaje51 ?? 0,
          puntaje52: match.puntaje52 ?? 0,
        };
      });
      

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
    this.selectedDate = event.target.value;
    this.filterMatchesByDate();
  }

  // Maneja el cambio en el select y actualiza la lista de partidos
  onDateSelectChange(event: any): void {
    this.selectedDate = event.target.value;
    this.filterMatchesByDate();
  }

  // Filtra los partidos mostrados según la fecha seleccionada
  private filterMatchesByDate(): void {
    this.matches = this.matchDates.find(date => date.fecha === this.selectedDate)?.partidos || [];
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
      campeonatoId: this.campeonato.id,  // ID del campeonato a ajustar según sea necesario
      estado: 'PREPARACION',
      equipo1Id: 0,
      equipo2Id: 0,
      numeroSets: 1,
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

  shouldDisplaySet(setNumber: number, match: VoleyMatchDTO): boolean {
    // Contamos cuántos sets ha ganado cada equipo
    let equipo1Wins = 0;
    let equipo2Wins = 0;

    if (setNumber === 3) {
      if (match.puntaje11 > match.puntaje12) equipo1Wins++;
      else if (match.puntaje12 > match.puntaje11) equipo2Wins++;
  
      if (match.puntaje21 > match.puntaje22) equipo1Wins++;
      else if (match.puntaje22 > match.puntaje21) equipo2Wins++;
  
      // Si alguno de los dos equipos ha ganado al menos 2 sets, mostramos el tercer set con marcador 0-0 si no se ha jugado
      return equipo1Wins >= 2 || equipo2Wins >= 2 || match.puntaje31 > 0;
    }
    if (setNumber === 5) {
      if (match.puntaje11 > match.puntaje12) equipo1Wins++;
      else if (match.puntaje12 > match.puntaje11) equipo2Wins++;
  
      if (match.puntaje21 > match.puntaje22) equipo1Wins++;
      else if (match.puntaje22 > match.puntaje21) equipo2Wins++;
  
      if (match.puntaje31 > match.puntaje32) equipo1Wins++;
      else if (match.puntaje32 > match.puntaje31) equipo2Wins++;
  
      if (match.puntaje41 > match.puntaje42) equipo1Wins++;
      else if (match.puntaje42 > match.puntaje41) equipo2Wins++;
  
      // Si alguno de los dos equipos ha ganado al menos 3 sets, mostramos el quinto set con marcador 0-0 si no se ha jugado
      return equipo1Wins >= 3 || equipo2Wins >= 3 || match.puntaje51 > 0;
    }
    return true; // Siempre mostrar el set 1 y set 2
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

  showEditarPartidoModal(match: VoleyMatchDTO){
    if (this.selectedMatch != match) this.selectedMatch = match
    else this.editarResultadoVoley.reloadPartidoData()
  }
}
