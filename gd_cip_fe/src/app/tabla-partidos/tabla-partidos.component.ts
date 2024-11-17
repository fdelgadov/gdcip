import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import * as moment from 'moment';
import { take } from 'rxjs';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { ConfirmationComponent } from '../confirmation/confirmation.component';
import { EditarResultadoComponent } from '../editar-resultado/editar-resultado.component';
import { Campeonato } from '../services/campeonato.service';
import { GlobalService } from '../services/global.service';
import { PartidoDTO, PartidoResponseDTO, PartidosService } from '../services/partidos.service';
import { EquipoService, Equipo } from '../services/equipo.service';

declare var bootstrap: any;

interface MatchDate {
  fecha: string;
  partidos: PartidoDTO[];
}

@Component({
  selector: 'app-tabla-partidos',
  templateUrl: './tabla-partidos.component.html',
  styleUrls: ['./tabla-partidos.component.css'],
})
export class TablaPartidosComponent implements OnInit {
  @Input() campeonato!: Campeonato
  @Output() onVistaPartidoOpen = new EventEmitter<void>();

  matchDates: MatchDate[] = [];
  eliminatoriaDates: MatchDate[] = [];
  eliminatoriaPhaseSelectedDate: MatchDate[] = [];
  matches: any[] = [];
  equiposMap: Map<number, Equipo> = new Map();
  selectedDate: string = moment().format('YYYY-MM-DD');
  phase: 'grupos' | 'eliminatorias' = 'grupos';
  eliminatoriaPhases = ['Octavos', 'Cuartos', 'Semifinal', 'Final'];
  isEliminatorias: boolean = false;
  selectedEliminatoriaPhase: string | null = null;
  eliminatoriasCreated: boolean = false;

  @ViewChild(EditarResultadoComponent) editarResultadoComponent!: EditarResultadoComponent;
  @ViewChild('confirmation') confirmation!: ConfirmationComponent;
  @ViewChild('confirmationPopup') confirmationPopup!: ConfirmationPopupComponent;
  @ViewChild('phaseChange') phaseChange!: ConfirmationComponent;
  @ViewChild('phaseChanged') phaseChanged!: ConfirmationComponent;

  partidoFutbolEstado = this.gs.partidoFutbolEstado;
  fechaSeleccionadaParaEliminar: string | null = null;

  constructor(
    private partidosService: PartidosService,
    private equipoService: EquipoService,
    private gs: GlobalService,
  ) { }

  ngOnInit(): void {
    this.loadMatches()
  }

  loadMatches(): void {
    this.partidosService.getPartidosByCampeonato(this.campeonato.id).subscribe((data) => {
      console.log('Partidos de campeonato', data);
      const processedData = data.map((match: PartidoResponseDTO) => {
        return {
          id: match.id,
          campeonatoId: match.campeonatoId,
          equipo1Id: match.equipo1?.id,
          equipo2Id: match.equipo2?.id,
          fecha: match.fecha ? moment(match.fecha).format('YYYY-MM-DD') : null,
          tipoResultado: match.tipoResultado || 'PREPARACION',
          marcadorEquipo1: match.marcadorEquipo1 || 0,
          marcadorEquipo2: match.marcadorEquipo2 || 0,
          mejorJugadorId: match.mejorJugadorId,
          mejorPorteroId: match.mejorPorteroId,
          fase: match.fase || 1,
          grupo: match.grupo || '',
        };
      })

      // Clasificar partidos según la fase
      this.matchDates = this.groupMatchesByDate(
        processedData.filter((match) => match.fase === this.gs.Fase.GRUPOS)
      );
      this.eliminatoriaDates = this.groupMatchesByDate(
        processedData.filter((match) => match.fase > this.gs.Fase.GRUPOS)
      );


      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : moment().format('YYYY-MM-DD');

      this.loadEquipos();
    });
  }

  groupMatchesByDate(matches: any[]): MatchDate[] {
    const grouped = matches.reduce((acc: any, match: any) => {
      const key = `${match.fase}-${match.fecha}`; // Agrupar por fase y fecha
      if (!acc[key]) {
        acc[key] = { fecha: match.fecha, fase: match.fase, partidos: [] };
      }
      acc[key].partidos.push(match);
      return acc;
    }, {});
    return Object.values(grouped);
  }


  // Cargamos los equipos y los almacenamos en el mapa
  loadEquipos(): void {
    const equipoIds = Array.from(
      new Set(this.matchDates.flatMap((d) => d.partidos.flatMap((p) => [p.equipo1Id, p.equipo2Id])))
    );
    equipoIds.forEach((id) => {
      if (!this.equiposMap.has(id) && id !== undefined) {
        this.equipoService.getEquipo(id).subscribe((equipo) => this.equiposMap.set(equipo.id, equipo));
      }
    });
  }

  // Método para obtener el nombre de un equipo dado su ID
  getEquipoNombre(id: number): string {
    return this.equiposMap.get(id)?.nombre || 'Equipo';
  }

  // Método para remover la fecha seleccionada y los partidos asociados
  removeFecha(selectedDate: string | null): void {
    this.fechaSeleccionadaParaEliminar = selectedDate;
    this.confirmationPopup.show();
  }

  // Se ejecuta cuando se confirma la eliminación de una fecha
  handleConfirmDelete(): void {
    if (!this.fechaSeleccionadaParaEliminar) return;

    const index = this.matchDates.findIndex(date => date.fecha === this.fechaSeleccionadaParaEliminar);

    if (index < 0) {
      console.error('Fecha no encontrada o no hay fechas para eliminar.');
      return;
    }

    const partidosIds = this.matchDates[index].partidos
      .map(partido => partido.id)
      .filter(id => id !== undefined);

    partidosIds.forEach(partidoId => {
      this.partidosService.deletePartido(partidoId as number).subscribe(
        () => {
          console.log(`Partido con ID ${partidoId} eliminado de la base de datos.`);
          this.matchDates.splice(index, 1);
          if (this.selectedDate === this.fechaSeleccionadaParaEliminar) {
            this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : '';
          }
          this.loadMatches();
          this.confirmation.show();
        },
        (error) => {
          console.error(`Error eliminando partido con ID ${partidoId}:`, error);
        }
      );
    });

    this.fechaSeleccionadaParaEliminar = null;
    this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : '';
  }

  // Se ejecuta si se cancela la eliminación
  handleCancelDelete(): void {
    this.fechaSeleccionadaParaEliminar = null;
    console.log('Eliminación cancelada.');
  }

  // Maneja el cambio en el input de tipo date para modificar la fecha de los partidos
  onDateChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedDate = input.value;
    this.filterMatchesByDate();
  }

  // Maneja el cambio en el select y actualiza la lista de partidos
  onDateSelectChange(event: Event): void {
    const selectedPhase = (event.target as HTMLSelectElement).value;
    if (this.phase === 'eliminatorias') {
      this.selectedEliminatoriaPhase = selectedPhase;
      console.log('Fase seleccionada:', selectedPhase);
      const partidos = this.eliminatoriaDates.flatMap((d) =>
        d.partidos.filter((p) => p.fase === this.getFaseValue(selectedPhase))
      );
      this.eliminatoriaPhaseSelectedDate = [{ fecha: selectedPhase, partidos }];
      console.log('Partidos para esta fase:', partidos);
    }
  }

  private getFaseValue(phase: string): number {
    switch (phase) {
      case 'Octavos': return this.gs.Fase.OCTAVOS;
      case 'Cuartos': return this.gs.Fase.CUARTOS;
      case 'Semifinal': return this.gs.Fase.SEMIFINAL;
      case 'Final': return this.gs.Fase.FINAL;
      default: return -1; // O algún valor por defecto
    }
  }

  // Actualiza la lista de partidos a mostrar basados en la fecha seleccionada
  filterMatchesByDate(): void {
    if (this.phase === 'grupos') {
      // Filtrar partidos solo de la fase de grupos
      this.matchDates
        .filter((date: any) => date.fecha === this.selectedDate) // Filtrar por fecha
        .flatMap((date: any) => date.partidos.filter((partido: PartidoDTO) => partido.fase === this.gs.Fase.GRUPOS)); // Filtrar por fase
    } else if (this.phase === 'eliminatorias' && this.selectedEliminatoriaPhase) {
      // Filtrar partidos solo de la fase de eliminatorias (según la subfase seleccionada)
      this.eliminatoriaDates
        .filter((date: any) => date.fecha === this.selectedEliminatoriaPhase) // Filtrar por fase
        .flatMap((date: any) =>
          date.partidos.filter((partido: PartidoDTO) => {
            return partido.fase >= this.gs.Fase.OCTAVOS && partido.fase <= this.gs.Fase.FINAL; // Filtrar fases eliminatorias
          })
        );
    }
  }

  // Agrega un partido a la fecha seleccionada
  addMatch(): void {
    const newMatch = {
      campeonatoId: this.campeonato.id,
      fecha: this.selectedDate,
      tipoResultado: 'PREPARACION',
      marcadorEquipo1: 0,
      marcadorEquipo2: 0,
      equipo1: 0,
      equipo2: 0,
    };

    this.partidosService.addPartido(newMatch).subscribe(
      (response) => {
        const match: PartidoDTO = {
          ...newMatch,
          id: response.id,
          equipo1Id: response.equipo1Id?.id || 0,
          equipo2Id: response.equipo2Id?.id || 0,
          fase: response.fase || 1,
          grupo: response.grupo || '',
          mejorJugadorId: response.mejorJugadorId,
          mejorPorteroId: response.mejorPorteroId,
        };

        const selectedDateMatches = this.matchDates.find(
          (date) => date.fecha === this.selectedDate
        );
        if (selectedDateMatches) {
          selectedDateMatches.partidos.push(match);
        } else {
          this.matchDates.push({
            fecha: this.selectedDate,
            partidos: [match],
          });
        }

        // Selecciona automáticamente la nueva fecha
        this.selectedDate = newMatch.fecha;
      },
      (error) => {
        console.error('Error al agregar partido:', error);
      }
    );
  }

  // Método para finalizar la fase
  finalizarFase(): void {
    const partidosSinFinalizar = this.matchDates
      .flatMap(date => date.partidos)
      .filter(partido => partido.tipoResultado !== 'REALIZADO');

    if (partidosSinFinalizar.length > 0) {
      this.phaseChanged.message = 'Partidos Sin Finalizar';
      this.phaseChanged.type = 'warning';
      this.phaseChanged.show();
      return;
    }
    if (this.eliminatoriasCreated === false) {
      this.phaseChange.show();
    } else {
      this.handleConfirmarFinalizacion();
    }
  }

  // Método de confirmación del popup para finalizar fase
  handleConfirmarFinalizacion(): void {
    this.phase = 'eliminatorias'; // Cambiar la fase a eliminatorias
    this.selectedDate = '';
    this.selectedEliminatoriaPhase = 'Octavos';

    const partidos = this.eliminatoriaDates.flatMap((d) =>
      d.partidos.filter((p) => p.fase === this.getFaseValue(this.selectedEliminatoriaPhase || 'Octavos'))
    );
    this.eliminatoriaPhaseSelectedDate = [{ fecha: this.selectedEliminatoriaPhase, partidos }];
    console.log('Partidos para esta fase:', partidos);
    if (this.eliminatoriasCreated === false) {
      this.phaseChanged.message = 'Fase Eliminatorias Creada';
      this.phaseChanged.type = 'success';
      this.phaseChanged.show();
    }
    this.eliminatoriasCreated = true;
  }

  // Método para regresar a la fase de grupos
  regresarAFaseGrupos(): void {
    this.phase = 'grupos';
    this.isEliminatorias = false;
    this.selectedDate = ''; // Reiniciar la fecha seleccionada

    this.loadMatches();
    this.selectedEliminatoriaPhase = null;
  }

  openOptions(match: PartidoDTO): void {
    const modalElement = document.getElementById('matchModal');
    const modal = new bootstrap.Modal(modalElement);
    //console.log(match.id)
    this.gs.partidoId = match.id || 0
    //console.log(`Match guardada: ${match.equipo1Id} ${match.equipo2Id}`)
    this.gs.partidoFutbolDTO = match
    this.editarResultadoComponent?.ngOnInit()

    console.log("Partido", this.gs.partidoFutbolDTO)

    // Escuchar el evento del componente hijo: Guardado del partido 
    this.editarResultadoComponent.onGuardarExitoso.pipe(take(1)).subscribe(() => {
      console.log('Se guardó el partido, cerrando modal...');
      this.cerrarModal();
      this.loadMatches(); // Recargar la lista de partidos después del guardado
    });

    modal.show();
  }

  openTeamModal(): void {
    const modalElement = document.getElementById('teamModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }

  onVistaPartido(): void {
    this.onVistaPartidoOpen.emit();
  }

  cerrarModal() {
    const modalElement = document.getElementById('matchModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal.hide(); // Cierra el modal
  }

  handleGuardarExitoso(exito: boolean) {
    this.ngOnInit()
  }
}