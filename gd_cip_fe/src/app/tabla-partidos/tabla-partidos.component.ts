import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import * as moment from 'moment';
import { take } from 'rxjs';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { ConfirmationComponent } from '../confirmation/confirmation.component';
import { EditarResultadoComponent } from '../editar-resultado/editar-resultado.component';
import { Campeonato } from '../services/campeonato.service';
import { Equipo, EquipoService } from '../services/equipo.service';
import { GlobalService } from '../services/global.service';
import { PartidoDTO, PartidoResponseDTO, PartidosService } from '../services/partidos.service';
import { ChangeDetectorRef } from '@angular/core';

declare var bootstrap: any;

interface MatchDate {
  fecha: string | null;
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
  selectedDate: string | null = moment().format('YYYY-MM-DD');
  phase: 'grupos' | 'eliminatorias' = 'grupos';
  eliminatoriaPhases: string[] = [];
  isEliminatorias: boolean = false;
  selectedEliminatoriaPhase: string | null = null;
  eliminatoriasCreated: boolean = false;

  //Array vacio para pasarte los equipos clasificados, estoy usando el global service
  equiposClasificados: any[] = [];

  @ViewChild(EditarResultadoComponent) editarResultadoComponent!: EditarResultadoComponent;
  @ViewChild('confirmation') confirmation!: ConfirmationComponent;
  @ViewChild('confirmationPopup') confirmationPopup!: ConfirmationPopupComponent;
  @ViewChild('phaseChange') phaseChange!: ConfirmationComponent;
  @ViewChild('phaseChanged') phaseChanged!: ConfirmationComponent;

  //Para pasar el listado de partidos de eliminatorias

  partidoFutbolEstado = this.gs.partidoFutbolEstado;
  fechaSeleccionadaParaEliminar: string | null = null;

  constructor(
    private partidosService: PartidosService,
    private equipoService: EquipoService,
    private gs: GlobalService,
    private cdr: ChangeDetectorRef,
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

      this.matchDates = this.groupMatchesByDate(
        processedData.filter((match) => match.fase === this.gs.Fase.GRUPOS)
      );
      this.eliminatoriaDates = this.groupMatchesByDate(
        processedData.filter((match) => match.fase > this.gs.Fase.GRUPOS)
      );
      //Servicio para actualizar los datos que recibe
      this.gs.updateEliminatoriaDates(this.eliminatoriaDates);
      

      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : null;
      this.loadEquipos();
    });
  }

  groupMatchesByDate(matches: any[]): MatchDate[] {
    const grouped = matches.reduce((acc: any, match: any) => {
      const key = `${match.fase}-${match.fecha}`;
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

  // Determina y genera partidos de eliminatorias según la cantidad de equipos
  async initializeEliminatorias(processedData: any[]): Promise<void> {
    const totalEquipos = this.equiposClasificados.length;

    console.log('Total de equipos:', totalEquipos);

    // Determinar la fase inicial según el total de equipos
    let faseInicial = this.gs.Fase.OCTAVOS; // Por defecto, 16 equipos
    if (totalEquipos < 3) {
      console.log('Ganador único por puntaje, no se generan partidos.');
      this.eliminatoriaPhases = []; // No hay fases en el select
      this.removeMatchesByPhase(this.gs.Fase.FINAL);
      this.removeMatchesByPhase(this.gs.Fase.SEMIFINAL);
      return;
    } else if (totalEquipos == 4) {
      faseInicial = this.gs.Fase.SEMIFINAL; // 4 equipos
    } else if (totalEquipos == 8) {
      faseInicial = this.gs.Fase.CUARTOS; // 8 equipos 
    }

    this.eliminateExtraPhases(faseInicial);
    // Crear partidos para cada fase desde la inicial hasta la final
    while (faseInicial >= this.gs.Fase.FINAL) {
      if (this.eliminatoriaPhases.includes(this.getFaseName(faseInicial))) {
        faseInicial--;
        continue;
      }
      if (!this.eliminatoriaPhases.includes(this.getFaseName(faseInicial))) {
        this.eliminatoriaPhases.push(this.getFaseName(faseInicial));
      }
      const existingMatches = this.eliminatoriaDates.reduce((count, date) => {
        // Filtramos solo los partidos de la fase específica
        const partidosFase = date.partidos.filter((p) => p.fase === faseInicial);
        return count + partidosFase.length;
      }, 0);
      console.log("PARTIDOS EXISTENTES", existingMatches)

      const expectedMatches = this.getExpectedMatchesCount(this.getFaseName(faseInicial));
      if (existingMatches < expectedMatches) {
        const partidosPorCrear = expectedMatches - existingMatches;
        console.log(`Faltan ${partidosPorCrear} partidos en ${this.getFaseName(faseInicial)}`);

        for (let i = 0; i < partidosPorCrear; i++) {
          await this.addMatch(faseInicial);
        }
      }
      // Pasar a la siguiente fase
      faseInicial--;
    }

    this.eliminatoriaPhases.sort((a, b) => {
      if (a === 'Octavos') return -1;
      if (a === 'Cuartos' && b === 'Semifinal') return -1;
      if (a === 'Cuartos' && b === 'Final') return -1;
      if (a === 'Semifinal' && b === 'Final') return -1;
      return 1;
    });

    console.log('FASEEEEEE:', this.eliminatoriaPhases[0]);
    console.log('Partidos de grupos:', this.matchDates);
    console.log('Partidos de eliminatorias:', this.eliminatoriaDates);
    //Service para enviar los partidos de eliminatorias al componente 8vos/4tos/semi
    this.gs.updateEliminatoriaDates(this.eliminatoriaDates);
    
    this.selectedEliminatoriaPhase = this.eliminatoriaPhases[0]

    this.onDateSelectChange({ target: { value: this.selectedEliminatoriaPhase } } as any);

    // Filtrando las fechas según la fase seleccionada
    this.eliminatoriaPhaseSelectedDate = this.eliminatoriaDates.filter((date) =>
      date.partidos.some((p) => p.fase === this.getFaseValue(this.selectedEliminatoriaPhase || 'Octavos'))
    );

    console.log('Fechas seleccionadas después del filtro:', this.eliminatoriaPhaseSelectedDate);
    this.cdr.detectChanges();
  }

  private getFaseName(phase: number): string {
    switch (phase) {
      case this.gs.Fase.OCTAVOS: return 'Octavos';
      case this.gs.Fase.CUARTOS: return 'Cuartos';
      case this.gs.Fase.SEMIFINAL: return 'Semifinal';
      case this.gs.Fase.FINAL: return 'Final';
      default: return '';
    }
  }

  private eliminateExtraPhases(faseInicial: number): void {
    const fasesActuales = this.eliminatoriaPhases.slice(); // Copia las fases actuales
    for (const fase of fasesActuales) {
      const faseNum = this.getFaseValue(fase);
      if (faseNum > faseInicial) {
        console.log(`Eliminando fase y partidos de ${fase}`);
        this.removeMatchesByPhase(faseNum);
        this.eliminatoriaPhases = this.eliminatoriaPhases.filter(
          (f) => f !== fase
        ); // Eliminar la fase del select
      }
    }
  }

  removeMatchesByPhase(phase: number): void {
    const partidosIds = this.eliminatoriaDates
      .flatMap((date) => date.partidos)
      .filter((partido) => partido.fase === phase)
      .map((partido) => partido.id)
      .filter((id) => id !== undefined);

    partidosIds.forEach((partidoId) => {
      this.partidosService.deletePartido(partidoId as number).subscribe(
        () => {
          console.log(`Partido con ID ${partidoId} eliminado de la base de datos.`);
          this.loadMatches();
        },
        (error) => {
          console.error(`Error eliminando partido con ID ${partidoId}:`, error);
        }
      );
    });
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
            this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : null;
          }
          this.loadMatches();
          this.confirmation.show();
        },
        (error) => {
          this.confirmation.message = 'Error al eliminar partido';
          this.confirmation.type = 'danger';
          this.confirmation.show();
          console.error(`Error eliminando partido con ID ${partidoId}:`, error);
        }
      );
    });

    this.fechaSeleccionadaParaEliminar = null;
    this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : null;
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
      console.log('Partidos de eliminatorias antes del filtro:', this.eliminatoriaDates);
      this.selectedEliminatoriaPhase = selectedPhase;
      console.log('Fase seleccionada eliminatoria:', this.selectedEliminatoriaPhase);

      // Filtrar las fechas basadas en la fase seleccionada
      const phaseValue = this.getFaseValue(this.selectedEliminatoriaPhase || 'Octavos');
      this.eliminatoriaPhaseSelectedDate = this.eliminatoriaDates.filter((date) =>
        date.partidos.some((partido) => partido.fase === phaseValue)
      );

      console.log('Fase seleccionada:', this.selectedEliminatoriaPhase, 'Valor:', phaseValue);
      console.log('Fechas después del filtro:', this.eliminatoriaPhaseSelectedDate);

      // Aquí puedes actualizar la interfaz o realizar acciones adicionales
      this.cdr.detectChanges();
    }
  }

  private getExpectedMatchesCount(phase: string): number {
    switch (phase) {
      case 'Octavos': return 8;
      case 'Cuartos': return 4;
      case 'Semifinal': return 2;
      case 'Final': return 2;
      default: return 0;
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
      const filteredDates = this.matchDates.filter((date) => date.fecha === this.selectedDate);
      console.log('Partidos de grupos filtrados:', filteredDates);
    } else if (this.phase === 'eliminatorias' && this.selectedEliminatoriaPhase) {
      const filteredDates = this.eliminatoriaDates.filter(
        (date) => date.partidos[0].fase === this.getFaseValue(this.selectedEliminatoriaPhase || 'Octavos')
      );
      console.log('Partidos de eliminatorias filtrados:', filteredDates);
    }
  }

  // Agrega un partido a la fecha seleccionada
  async addMatch(phase: number): Promise<void> {
    const newMatch = {
      campeonatoId: this.campeonato.id,
      fecha: this.selectedDate,
      tipoResultado: 'PREPARACION',
      marcadorEquipo1: 0,
      marcadorEquipo2: 0,
      equipo1: null,
      equipo2: null,
      fase: phase || 1,
      grupo: null,
    };
    return new Promise((resolve, reject) => {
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

          if (this.phase === 'eliminatorias') {
            const phaseDate = this.eliminatoriaDates.find((d) => d.fecha === this.selectedDate);
            if (phaseDate) {
              phaseDate.partidos.push(match);
            } else {
              this.eliminatoriaDates.push({ fecha: this.selectedDate, partidos: [match] });
            }
          } else {
            const groupDate = this.matchDates.find((d) => d.fecha === this.selectedDate);
            if (groupDate) {
              groupDate.partidos.push(match);
            } else {
              this.matchDates.push({ fecha: this.selectedDate, partidos: [match] });
            }
          }
          this.matchDates = this.groupMatchesByDate(
            this.matchDates.flatMap((date) => date.partidos).filter((match) => match.fase === this.gs.Fase.GRUPOS)
          );
          this.eliminatoriaDates = this.groupMatchesByDate(
            this.eliminatoriaDates.flatMap((date) => date.partidos).filter((match) => match.fase > this.gs.Fase.GRUPOS)
          );

          resolve(); // Resuelve la promesa cuando el partido se ha agregado correctamente
        },
        (error) => {
          console.error('Error al agregar partido:', error);
          reject(error); // Rechaza la promesa en caso de error
        }
      );
    });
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
    this.phase = 'eliminatorias';
    this.selectedDate = null;
    this.selectedEliminatoriaPhase = 'Octavos';

    if (this.eliminatoriasCreated === false) {
      this.phaseChanged.message = 'Fase Eliminatorias Creada';
      this.phaseChanged.type = 'success';
      this.phaseChanged.show();
    }
    this.eliminatoriasCreated = true;
    console.log('Fase finalizada');
    this.gs.finalizarFase(this.campeonato.id);

    //Se subscribe al servicio y recibe los equipos clasificados, 
    //Lo recibe ahora esta emplementado al momento de dar en eliminatorias
    
    
    this.gs.getEquiposClasificados$(this.campeonato.id).pipe(take(1)).subscribe(equipos => {
      this.equiposClasificados = equipos;
      console.log('Array de equipos clasificados recibido:', this.equiposClasificados);
    
      if (this.equiposClasificados.length === 0) {
        console.error('No se recibieron equipos clasificados.');
      } else {
        this.initializeEliminatorias(this.equiposClasificados);
      }
    });
    
  }

  // Método para regresar a la fase de grupos
  regresarAFaseGrupos(): void {
    this.phase = 'grupos';
    this.isEliminatorias = false;
    this.selectedDate = null;

    this.loadMatches();
    this.selectedEliminatoriaPhase = null;
  }

  openOptions(match: PartidoDTO): void {
    const modalElement = document.getElementById('matchModal');
    const modal = new bootstrap.Modal(modalElement);
    const fecha = match.fecha || '';
    this.gs.partidoId = match.id || 0
    this.gs.partidoFutbolDTO = match
    this.editarResultadoComponent?.ngOnInit()
    console.log(this.selectedEliminatoriaPhase)

    console.log("Partido", this.gs.partidoFutbolDTO)

    this.editarResultadoComponent.onGuardarExitoso.pipe(take(1)).subscribe(() => {
      console.log('Se guardó el partido, cerrando modal...');
      this.cerrarModal();
      this.loadMatches();
      this.selectedDate = fecha;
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
    modal.hide();
  }

  handleGuardarExitoso(exito: boolean) {
    this.ngOnInit()
  }
}