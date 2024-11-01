import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { GlobalService } from '../services/global.service';
import { PartidosVolleyService, VoleyMatchDTO } from '../services/partidos-volley.service';
import { ConfirmationComponent } from '../confirmation/confirmation.component';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';

import * as moment from 'moment';
import { Campeonato } from '../services/campeonato.service';
import { EditarResultadoVoleyComponent } from '../editar-resultado-voley/editar-resultado-voley.component';
import { Subject, take, takeUntil } from 'rxjs';

declare var bootstrap: any

@Component({
  selector: 'app-tabla-partidos-voley',
  templateUrl: './tabla-partidos-voley.component.html',
  styleUrls: ['./tabla-partidos-voley.component.css']
})
export class TablaPartidosVoleyComponent implements OnInit, OnDestroy {
  @Input() campeonato!: Campeonato

  selectedDate: string = moment().format('YYYY-MM-DD');
  matchDates: { fecha: string, partidos: VoleyMatchDTO[] }[] = [];
  matches: VoleyMatchDTO[] = [];

  selectedMatch!: VoleyMatchDTO
  isEditarPartidoModalOpen = false

  @ViewChild('confirmation') confirmation!: ConfirmationComponent;
  @ViewChild('confirmationPopup') confirmationPopup!: ConfirmationPopupComponent;
  @ViewChild(EditarResultadoVoleyComponent) editarResultadoVoley!: EditarResultadoVoleyComponent

  partidoVoleyEstado = this.gs.partidoFutbolEstado;
  fechaSeleccionadaParaEliminar: string | null = null;  

  destroy$ = new Subject<void>()

  constructor (
    private gs: GlobalService,
    private pvs: PartidosVolleyService,
  ) {}

  ngOnInit(): void {
    console.log("Campeonato", this.campeonato)
    //Carga los partidos de voley
    this.loadMatches();
  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }

  loadMatches() {
    const campeonatoId = this.campeonato.id
    this.gs.partidosSubject$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.matches = data.map((match: any) => {
          //console.log("partidos de voley", match);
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

  // Método para remover la fecha seleccionada y mostrar el popup de confirmación
  removeFecha(fechaSeleccionada: string): void {
    this.fechaSeleccionadaParaEliminar = fechaSeleccionada;
    this.confirmationPopup.show(); // Muestra el popup de confirmación
  }

  // Se ejecuta cuando se confirma la eliminación de una fecha
  handleConfirmDelete(): void {
    if (!this.fechaSeleccionadaParaEliminar) {
      return;
    }

    const index = this.matchDates.findIndex(date => date.fecha === this.fechaSeleccionadaParaEliminar);

    if (index < 0) {
      console.error('Fecha no encontrada o no hay fechas para eliminar.');
      return;
    }

    const partidosIds = this.matchDates[index].partidos
      .map(partido => partido.id)
      .filter(id => id !== undefined);

    if (partidosIds.length === 0) {
      console.error('No hay partidos con ID válido para eliminar.');
      return;
    }

    // Eliminar los partidos uno por uno
    partidosIds.forEach(partidoId => {
      this.pvs.deleteById(partidoId as number).subscribe(
        () => {
          console.log(`Partido con ID ${partidoId} eliminado.`);

          // Después de eliminar todos los partidos, eliminar la fecha
          if (partidoId === partidosIds[partidosIds.length - 1]) {
            this.matchDates.splice(index, 1); // Elimina la fecha
            this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : ''; // Actualiza la fecha seleccionada
            this.filterMatchesByDate();
            this.confirmation.show();
          }
        },
        (error) => {
          console.error(`Error eliminando partido con ID ${partidoId}:`, error);
        }
      );
    });

    this.fechaSeleccionadaParaEliminar = null; // Reinicia la variable
  }

  // Se ejecuta si se cancela la eliminación
  handleCancelDelete(): void {
    this.fechaSeleccionadaParaEliminar = null;
    console.log('Eliminación cancelada.');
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
      numeroSets: 3,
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
    // Simplemente muestra el set si el número del set es menor o igual al número de sets configurados en el partido
    return setNumber <= match.numeroSets;
  }

  // Calcula la cantidad de sets ganados por un equipo en el partido
  calculateSetsWon(match: VoleyMatchDTO, equipo: 'equipo1' | 'equipo2'): number {
    let setsWon = 0;
    
    if (equipo === 'equipo1') {
      if (match.puntaje11 > match.puntaje12) setsWon++;
      if (match.puntaje21 > match.puntaje22) setsWon++;
      if (match.puntaje31 > match.puntaje32) setsWon++;
      if (match.puntaje41 > match.puntaje42) setsWon++;
      if (match.puntaje51 > match.puntaje52) setsWon++;
    } else {
      if (match.puntaje12 > match.puntaje11) setsWon++;
      if (match.puntaje22 > match.puntaje21) setsWon++;
      if (match.puntaje32 > match.puntaje31) setsWon++;
      if (match.puntaje42 > match.puntaje41) setsWon++;
      if (match.puntaje52 > match.puntaje51) setsWon++;
    }

    return setsWon;
  }
    
  openTeamModal(): void {
    const modal = new bootstrap.Modal(document.getElementById('teamModal'), {
      keyboard: false,
    });
    modal.show();
    // this.onVistaPartidoOpen.emit();
  }

  showEditarPartidoModal(match: VoleyMatchDTO){
    const element = document.getElementById("matchModal")
    const modal = new bootstrap.Modal(element)
    modal.show()
    if (this.selectedMatch != match) this.selectedMatch = match
    else this.editarResultadoVoley.reloadPartidoData()
  }

  handleEliminarPartido(){
    console.log("handleEliminarPartido")
    const element = document.getElementById("matchModal")
    const modal = bootstrap.Modal.getInstance(element)
    modal.hide()
  }

  handleGuardarPartido(){
    console.log("handleOnGuardarPartido")
    const element = document.getElementById("matchModal")
    const modal = bootstrap.Modal.getInstance(element)
    modal.hide()
  }
}
