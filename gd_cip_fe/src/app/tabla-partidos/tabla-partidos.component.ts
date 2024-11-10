import { Component, OnInit, Output, EventEmitter, ViewChild, Input } from '@angular/core';
import { PartidosService, PartidoDTO } from '../services/partidos.service';
import { GlobalService } from '../services/global.service';
import { EditarResultadoComponent } from '../editar-resultado/editar-resultado.component';
import { ConfirmationComponent } from '../confirmation/confirmation.component';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { take } from 'rxjs';

import * as moment from 'moment';
import { Campeonato } from '../services/campeonato.service';

declare var bootstrap: any;

interface Team {
  email: string;
  nombre: string;
  entrenador: string;
  grupoId: number;
  campeonatoId: number;
}

interface Match {
  campeonatoId: number;
  fecha: string;
  tipoResultado: string;
  team1: string;
  team1Icon?: string;
  score1: number;
  team2: string;
  team2Icon?: string;
  score2: number;
  status: string;
  id?: number;
  equipo1Id?: number;
  equipo2Id?: number;
  mejorJugadorId?: number;
  mejorPorteroId?: number;
}

interface MatchDate {
  fecha: string;
  partidos: Match[];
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
  selectedDate: string = moment().format('YYYY-MM-DD'); 
  phase: string = 'grupos';
  eliminatoriaPhases = ['Octavos', 'Cuartos', 'Semifinal', 'Final'];
  isEliminatorias: boolean = false; // Estado para mostrar el select adecuado
  selectedPhase: string = '';
  eliminatoriasCreated: boolean = false;

  @ViewChild(EditarResultadoComponent) editarResultadoComponent!: EditarResultadoComponent;
  @ViewChild('confirmation') confirmation!: ConfirmationComponent;
  @ViewChild('confirmationPopup') confirmationPopup!: ConfirmationPopupComponent;
  @ViewChild('phaseChange') phaseChange!: ConfirmationComponent;
  @ViewChild('phaseChanged') phaseChanged!: ConfirmationComponent;

  partidoFutbolEstado = this.gs.partidoFutbolEstado
  fechaSeleccionadaParaEliminar: string | null = null;

  constructor(
    private partidosService: PartidosService,
    private gs: GlobalService,
  ) {}

  ngOnInit(): void {
    /*
    // Nos suscribimos a los cambios del idCampeonato
    this.gs.campeonatoSelected$.subscribe(id => {
      this.idCampeonato = id;
      //console.log("idCampeonato recibido del GlobalService:", this.idCampeonato);
      this.loadMatches(); // Cargamos los partidos cuando obtenemos el idCampeonato
    });
    */
   this.loadMatches()
  }

  loadMatches(): void {

    this.partidosService.getPartidosByCampeonato(this.campeonato.id).subscribe((data) => {
      console.log('Partidos de campeonato',data);

      /*
      const filteredData = data.filter((match: any) => {
        return match.equipo1?.campeonatoId === this.campeonato.id || match.equipo2?.campeonatoId === this.campeonato.id;
      });
      */

      //const processedData = filteredData.map((match: any) => {
      const processedData = data.map((match: any) => {
        const defaultTeam: Team = {
          email: '',
          nombre: 'Equipo',
          entrenador: '',
          grupoId: 0,
          campeonatoId: 0,
        };

        return {
          campeonatoId: match.campeonatoId || 0,
          fecha: moment(match.fecha).format('YYYY-MM-DD') || '',
          tipoResultado: match.tipoResultado || 'PREPARACION',
          team1: match.equipo1?.nombre || defaultTeam.nombre,
          team1Icon: '',
          score1: match.marcadorEquipo1 || 0,
          team2: match.equipo2?.nombre || defaultTeam.nombre,
          team2Icon: '',
          score2: match.marcadorEquipo2 || 0,
          status: match.tipoResultado || 'PREPARACION',
          equipo1Id: match.equipo1?.id || 0,
          equipo2Id: match.equipo2?.id || 0,
          id: match.id || 0,
          mejorJugadorId: match.mejorJugadorId,
          mejorPorteroId: match.mejorPorteroId
        };
      });

      this.matchDates = this.groupMatchesByDate(processedData);
      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : moment().format('YYYY-MM-DD');
      this.filterMatchesByDate();
    });
  }

  groupMatchesByDate(data: Match[]): MatchDate[] {
    const matchesByDate: { [key: string]: Match[] } = {};

    data.forEach((item) => {
      if (!matchesByDate[item.fecha]) {
        matchesByDate[item.fecha] = [];
      }
      matchesByDate[item.fecha].push(item);
    });

    return Object.keys(matchesByDate).map((fecha) => ({
      fecha,
      partidos: matchesByDate[fecha],
    }));
  }

  // Método para remover la fecha seleccionada y los partidos asociados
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

    partidosIds.forEach(partidoId => {
      this.partidosService.deletePartido(partidoId as number).subscribe(
        () => {
          console.log(`Partido con ID ${partidoId} eliminado de la base de datos.`);
          this.matchDates.splice(index, 1);
          if (this.selectedDate === this.fechaSeleccionadaParaEliminar) {
            this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : '';
          }
          this.confirmation.show(); // Muestra el mensaje de confirmación de eliminación
        },
        (error) => {
          console.error(`Error eliminando partido con ID ${partidoId}:`, error);
        }
      );
    });

    this.fechaSeleccionadaParaEliminar = null; // Reinicia la variable
    this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : ''; // Actualiza la fecha seleccionada
  }

  // Se ejecuta si se cancela la eliminación
  handleCancelDelete(): void {
    this.fechaSeleccionadaParaEliminar = null;
    console.log('Eliminación cancelada.');
  }

  // Maneja el cambio en el input de tipo date para modificar la fecha de los partidos
  onDateChange(event: any): void {
    const newDate = event.target.value; // Nueva fecha seleccionada
    // Obtén los partidos que corresponden a la fecha seleccionada
    const selectedMatches = this.matches; // Suponiendo que "matches" contiene los partidos para la fecha seleccionada
  }

  // Maneja el cambio en el select y actualiza la lista de partidos
  onDateSelectChange(event: Event): void {
    const selectedPhase = (event.target as HTMLSelectElement).value;
    this.selectedDate = selectedPhase;
  }

  // Actualiza la lista de partidos a mostrar basados en la fecha seleccionada
  private filterMatchesByDate(): void {
    this.matches = this.matchDates.find(date => date.fecha === this.selectedDate)?.partidos || [];
  }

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
        const match: Match = {
          ...newMatch,
          team1: 'Equipo 1',
          team1Icon: '',
          score1: newMatch.marcadorEquipo1,
          team2: 'Equipo 2',
          team2Icon: '',
          score2: newMatch.marcadorEquipo2,
          status: newMatch.tipoResultado,
          id: response.id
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
      .filter(partido => partido.status !== 'REALIZADO');
  
    if (partidosSinFinalizar.length > 0) {
      this.phaseChanged.message = 'Partidos Sin Finalizar';
      this.phaseChanged.type = 'warning';
      this.phaseChanged.show();
      return;
    }
    if(this.eliminatoriasCreated === false) {
      this.phaseChange.show();
    } else {
      this.handleConfirmarFinalizacion();
    }
  }

  // Método de confirmación del popup para finalizar fase
  handleConfirmarFinalizacion(): void {
    this.phase = 'eliminatorias'; // Cambiar la fase a eliminatorias
    this.selectedDate = 'Octavos'; // Seleccionar la primera fase de eliminatorias por defecto
    this.isEliminatorias = true;
    if(this.eliminatoriasCreated === false) { 
      this.phaseChanged.message = 'Fase Eliminatorias Creada';
      this.phaseChanged.type = 'success';
      this.phaseChanged.show();
    }
    this.eliminatoriasCreated = true;
    this.generarPartidosEliminatorias();
  }

  // Método para generar los partidos de eliminatorias dependiendo de la fase actual
  generarPartidosEliminatorias(): void {
    const fasesEliminatorias =  {
      'Octavos': 8,       // 8 partidos en octavos
      'Cuartos': 4,       // 4 partidos en cuartos
      'Semifinal': 2,     // 2 partidos en semifinales
      'Final': 1          // 1 partido en la final
    };

    const partidosPorFase = fasesEliminatorias[this.selectedDate as keyof typeof fasesEliminatorias];

    if (partidosPorFase) {
      const partidosGenerados: Match[] = [];
      
      // Generar los partidos según la fase
      for (let i = 0; i < partidosPorFase; i++) {
        const match: Match = {
          campeonatoId: this.campeonato.id,
          fecha: this.selectedDate,
          tipoResultado: 'PREPARACION',
          team1: `Equipo ${i * 2 + 1}`, // Ejemplo: Equipo 1, Equipo 3, etc.
          team1Icon: '',
          score1: 0,
          team2: `Equipo ${i * 2 + 2}`, // Ejemplo: Equipo 2, Equipo 4, etc.
          team2Icon: '',
          score2: 0,
          status: 'PREPARACION',
          id: i + 1, // Un ID único para cada partido
        };

        partidosGenerados.push(match);
      }

      // Agregar los partidos generados a la fecha seleccionada
      this.matchDates.push({
        fecha: this.selectedDate,
        partidos: partidosGenerados
      });

      // Establecer la fecha seleccionada como la actual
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
      const processedData = data.map((match: any) => {
        const defaultTeam: Team = {
          email: '',
          nombre: 'Equipo',
          entrenador: '',
          grupoId: 0,
          campeonatoId: 0,
        };

        return {
          campeonatoId: match.campeonatoId || 0,
          fecha: moment(match.fecha).format('YYYY-MM-DD') || '',
          tipoResultado: match.tipoResultado || 'PREPARACION',
          team1: match.equipo1?.nombre || defaultTeam.nombre,
          team1Icon: '',
          score1: match.marcadorEquipo1 || 0,
          team2: match.equipo2?.nombre || defaultTeam.nombre,
          team2Icon: '',
          score2: match.marcadorEquipo2 || 0,
          status: match.tipoResultado || 'PREPARACION',
          equipo1Id: match.equipo1?.id || 0,
          equipo2Id: match.equipo2?.id || 0,
          id: match.id || 0,
          mejorJugadorId: match.mejorJugadorId,
          mejorPorteroId: match.mejorPorteroId
        };
      });

      // Agrupar los partidos por fecha y asignar el resultado a `matchDates`
      this.matchDates = this.groupMatchesByDate(processedData);
      console.log("Regresaste a la fase de grupos y se restablecieron las fechas de grupos desde el backend.");
      this.selectedDate = this.matchDates.length > 0 ? this.matchDates[0].fecha : moment().format('YYYY-MM-DD');
      this.filterMatchesByDate();
    });
  }

  openOptions(match: Match): void {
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