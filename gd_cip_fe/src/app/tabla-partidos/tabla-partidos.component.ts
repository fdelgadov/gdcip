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
          equipo1Id: match.equipo1.id,
          equipo2Id: match.equipo2.id,
          fecha: match.fecha ? moment(match.fecha).format('YYYY-MM-DD') : '',
          tipoResultado: match.tipoResultado || 'PREPARACION',
          marcadorEquipo1: match.marcadorEquipo1 || 0,
          marcadorEquipo2: match.marcadorEquipo2 || 0,
          mejorJugadorId: match.mejorJugadorId,
          mejorPorteroId: match.mejorPorteroId,
          fase: match.fase || 1,
          grupo: match.grupo || '',
        };
      }).filter((match: PartidoDTO) => {
        if (this.phase === 'grupos') {
          return match.fase === this.gs.Fase.GRUPOS && !!match.fecha;
        } else if (this.phase === 'eliminatorias') {
          return match.fase > this.gs.Fase.GRUPOS && match.fase === this.gs.Fase[this.selectedEliminatoriaPhase?.toUpperCase() as keyof typeof this.gs.Fase];
        }
        return false;
      });

      this.matchDates = this.groupMatchesByDate(processedData);
      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : moment().format('YYYY-MM-DD');
      this.filterMatchesByDate();

      this.loadEquipos();
    });
  }

  groupMatchesByDate(data: PartidoDTO[]): MatchDate[] {
    const matchesByDate: { [key: string]: PartidoDTO[] } = {};

    data.forEach((item) => {
      if (!matchesByDate[item.fecha || '']) {
        matchesByDate[item.fecha || ''] = [];
      }
      matchesByDate[item.fecha || ''].push(item);
    });

    return Object.keys(matchesByDate).map((fecha) => ({
      fecha,
      partidos: matchesByDate[fecha],
    }));
  }

  // Cargamos los equipos y los almacenamos en el mapa
  loadEquipos(): void {
    const equipoIds = [
      ...new Set(
        this.matchDates.flatMap((date) =>
          date.partidos.flatMap((match) => [match.equipo1Id, match.equipo2Id])
        )
      ),
    ];

    equipoIds.forEach((equipoId) => {
      this.equipoService.getEquipo(equipoId).subscribe((equipo) => {
        this.equiposMap.set(equipo.id, equipo);  // Guardamos el equipo en el mapa
      });
    });
  }

  // Método para obtener el nombre de un equipo dado su ID
  getEquipoNombre(id: number): string {
    const equipo = this.equiposMap.get(id);
    return equipo ? equipo.nombre : 'Desconocido';
  }

  // Método para remover la fecha seleccionada y los partidos asociados
  removeFecha(fechaSeleccionada: string): void {
    this.fechaSeleccionadaParaEliminar = fechaSeleccionada;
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
  onDateChange(event: any): void {
    const newDate = event.target.value;
    const selectedMatches = this.matches;
  }

  // Maneja el cambio en el select y actualiza la lista de partidos
  onDateSelectChange(event: Event): void {
    const selectedPhase = (event.target as HTMLSelectElement).value;

    if (this.eliminatoriasCreated === false) {
      this.selectedDate = selectedPhase;
    } else {
      this.selectedEliminatoriaPhase = (event.target as HTMLSelectElement).value;
      this.filterMatchesByPhase();
    }
  }

  filterMatchesByPhase(): void {
    this.matches = this.matchDates
      .flatMap(date => date.partidos)
      .filter(match => match.fase === this.gs.Fase[this.selectedEliminatoriaPhase?.toUpperCase() as keyof typeof this.gs.Fase]);
  }

  // Actualiza la lista de partidos a mostrar basados en la fecha seleccionada
  private filterMatchesByDate(): void {
    this.matches = this.matchDates.find(date => date.fecha === this.selectedDate)?.partidos || [];
  }

  // Agrega un partido a la fecha seleccionada
  addMatch(): void {
    const newMatch: PartidoDTO = {
      id: 0,
      campeonatoId: this.campeonato.id,
      equipo1Id: 0,
      equipo2Id: 0,
      fecha: this.selectedDate,
      tipoResultado: 'PREPARACION',
      marcadorEquipo1: 0,
      marcadorEquipo2: 0,
      mejorJugadorId: 0,
      mejorPorteroId: 0,
      fase: 1,
      grupo: '',
    };

    this.partidosService.addPartido(newMatch).subscribe(
      (response: PartidoResponseDTO) => {
        // Se actualiza el partido con la respuesta del servidor
        const match: PartidoDTO = {
          id: response.id,
          campeonatoId: response.campeonatoId,
          equipo1Id: response.equipo1.id,
          equipo2Id: response.equipo2.id,
          fecha: response.fecha ? moment(response.fecha).format('YYYY-MM-DD') : this.selectedDate,
          tipoResultado: response.tipoResultado || 'PREPARACION',
          marcadorEquipo1: response.marcadorEquipo1 || 0,
          marcadorEquipo2: response.marcadorEquipo2 || 0,
          mejorJugadorId: response.mejorJugadorId || 0,
          mejorPorteroId: response.mejorPorteroId || 0,
          fase: response.fase || 1,
          grupo: response.grupo || '',
        };

        // Busca la fecha seleccionada en matchDates y agrega el nuevo partido
        const selectedDateMatches = this.matchDates.find((date) => date.fecha === this.selectedDate);
        if (selectedDateMatches) {
          selectedDateMatches.partidos.push(match);
        } else {
          // Si no existe la fecha en matchDates, crea una nueva entrada
          this.matchDates.push({
            fecha: this.selectedDate,
            partidos: [match],
          });
        }

        // Refresca los partidos mostrados para que incluya el nuevo
        this.selectedDate = newMatch.fecha || this.selectedDate;
        this.filterMatchesByDate();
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
    if (this.eliminatoriasCreated === false) {
      this.phaseChanged.message = 'Fase Eliminatorias Creada';
      this.phaseChanged.type = 'success';
      this.phaseChanged.show();
    }
    this.eliminatoriasCreated = true;
    this.generarPartidosEliminatorias();
  }

  // Método para generar los partidos de eliminatorias dependiendo de la fase actual
  generarPartidosEliminatorias(): void {
    const fasesEliminatorias = {
      'Octavos': 8,       // 8 partidos en octavos
      'Cuartos': 4,       // 4 partidos en cuartos
      'Semifinal': 2,     // 2 partidos en semifinales
      'Final': 1          // 1 partido en la final
    };

    const partidosPorFase = fasesEliminatorias[this.selectedDate as keyof typeof fasesEliminatorias];

    if (partidosPorFase) {
      const partidosGenerados: PartidoResponseDTO[] = [];
      for (let i = 0; i < partidosPorFase; i++) {
        const match: PartidoResponseDTO = {
          id: i + 1,
          campeonatoId: this.campeonato.id,
          fecha: this.selectedDate,
          tipoResultado: 'PREPARACION',
          marcadorEquipo1: 0,
          marcadorEquipo2: 0,
          equipo1: { id: i * 2 + 1, email: '', nombre: `Equipo ${i * 2 + 1}`, entrenador: '', grupoId: 1, campeonatoId: 1 },
          equipo2: { id: i * 2 + 2, email: '', nombre: `Equipo ${i * 2 + 2}`, entrenador: '', grupoId: 1, campeonatoId: 1 },
          equipo1Id: i * 2 + 1,
          equipo2Id: i * 2 + 2,
          mejorJugadorId: 0,
          mejorPorteroId: 0,
          fase: this.gs.Fase[this.selectedEliminatoriaPhase as keyof typeof this.gs.Fase],
          grupo: '',
        };
        partidosGenerados.push(match);
      }

      this.matchDates.push({
        fecha: this.selectedDate,
        partidos: partidosGenerados
      });

      this.selectedDate = this.selectedDate;
    }
  }

  // Método para regresar a la fase de grupos
  regresarAFaseGrupos(): void {
    this.phase = 'grupos';
    this.isEliminatorias = false;
    this.selectedDate = ''; // Reiniciar la fecha seleccionada

    // Llamada al servicio para obtener las fechas de grupos desde el backend
    this.partidosService.getPartidosByCampeonato(this.campeonato.id).subscribe((data) => {
      const processedData = data.map((match: PartidoResponseDTO) => {
        return {
          ...match,
          fecha: moment(match.fecha).format('YYYY-MM-DD'),
        };
      });

      this.matchDates = this.groupMatchesByDate(processedData);
      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : moment().format('YYYY-MM-DD');
      this.filterMatchesByDate();
    });
    this.selectedEliminatoriaPhase = null;
  }

  obtenerNombreFase(fase: number): string {
    switch (fase) {
      case this.gs.Fase.OCTAVOS:
        return 'Octavos de Final';
      case this.gs.Fase.CUARTOS:
        return 'Cuartos de Final';
      case this.gs.Fase.SEMIFINAL:
        return 'Semifinal';
      case this.gs.Fase.FINAL:
        return 'Final';
      default:
        return '';
    }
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