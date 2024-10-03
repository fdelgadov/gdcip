import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PartidosService } from '../services/partidos.service';
import { GlobalService } from '../services/global.service';
import { EditarResultadoComponent } from '../editar-resultado/editar-resultado.component';
import { take } from 'rxjs';

declare var bootstrap: any;

interface Team {
  email: string;
  nombre: string;
  entrenador: string;
  grupoId: number;
  campeonatoId: number;
}

interface Match {
  faseId: number;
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
}

interface MatchDate {
  fecha: string;
  partidos: Match[];
}

@Component({
  selector: 'app-tabla-partidos',
  templateUrl: './tabla-partidos.component.html',
  styleUrls: ['./tabla-partidos.component.css'],
  providers:[DatePipe]
})
export class TablaPartidosComponent implements OnInit {
  matchDates: MatchDate[] = [];
  selectedDate: string = '';
  @Output() onVistaPartidoOpen = new EventEmitter<void>();
  @ViewChild(EditarResultadoComponent) editarResultadoComponent!: EditarResultadoComponent;
  toggleDatePicker: boolean = false;
  formattedDate: string = '';
  

  partidoFutbolEstado = this.gs.partidoFutbolEstado

  constructor(
    private partidosService: PartidosService,
    private gs: GlobalService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches(): void {
    this.partidosService.getPartidos().subscribe((data) => {
      console.log(data);

      const processedData = data.map((match: any) => {
        if (
          !match.equipo1 ||
          !match.equipo1.id ||
          !match.equipo2 ||
          !match.equipo2.id
        ) {
          return {
            faseId: match.faseId || 0,
            equipo1: {
              email: '',
              nombre: 'Equipo 1',
              entrenador: '',
              grupoId: 0,
              campeonatoId: 0,
            },
            equipo2: {
              email: '',
              nombre: 'Equipo 2',
              entrenador: '',
              grupoId: 0,
              campeonatoId: 0,
            },
            fecha: match.fecha || '',
            tipoResultado: 'NO REALIZADO',
            id: match.id || 0,
            team1: 'Equipo 1',
            team1Icon: '',
            score1: 0,
            team2: 'Equipo 2',
            team2Icon: '',
            score2: 0,
            group: 'Grupo X',
            status: 'NO REALIZADO',
          };
        }
        return {
          ...match,
          team1: match.equipo1.nombre,
          team1Icon: '',
          score1: match.marcadorEquipo1,
          team2: match.equipo2.nombre,
          team2Icon: '',
          score2: match.marcadorEquipo2,
          group: match.equipo1.grupoId,
          status: match.tipoResultado,
          equipo1Id: match.equipo1.id,
          equipo2Id: match.equipo2.id,
        };
      });

      const groupedMatches = this.groupMatchesByDate(processedData);
      this.matchDates = groupedMatches;
      if (this.matchDates.length > 0) {
        this.selectedDate = this.matchDates[0].fecha;
      }
      else {
        this.selectedDate = "fecha-hoy"
      }
    });
  }

  groupMatchesByDate(data: Match[]): MatchDate[] {
    const matchesByDate: { [key: string]: Match[] } = {};

    data.forEach((item) => {
      const fecha = item.fecha;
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

  addFecha() {
    const nuevaFecha = { fecha: '', partidos: [] };
    this.matchDates.push(nuevaFecha);
    this.selectedDate = '';
    this.updateFormattedDate(); // Actualiza la fecha formateada
  }
  
  // Método para remover la fecha seleccionada y los partidos asociados
  removeFecha(index: number): void {
    if (this.matchDates.length === 0 || index < 0 || index >= this.matchDates.length) {
      console.error('Índice fuera de rango o no hay fechas para eliminar.');
      return;
    }
  
    // Confirmación antes de eliminar la fecha y los partidos asociados.
    const confirmation = window.confirm(
      `¿Estás seguro de que deseas eliminar la fecha ${index + 1} y todos los partidos asociados?`
    );
  
    if (confirmation) {
      // Obtener los ID de todos los partidos de la fecha seleccionada.
      const partidosIds = this.matchDates[index].partidos.map((partido) => partido.id).filter(id => id !== undefined);
  
      if (partidosIds.length === 0) {
        console.error('No hay partidos con ID válido para eliminar.');
        return;
      }
  
      // Realizar una llamada al servicio para eliminar cada partido por su ID.
      partidosIds.forEach((partidoId) => {
        this.partidosService.deletePartido(partidoId as number).subscribe(
          (response) => {
            console.log(`Partido con ID ${partidoId} eliminado de la base de datos:`, response);
  
            // Elimina la fecha del array `matchDates` después de que se hayan eliminado todos los partidos.
            this.matchDates.splice(index, 1);
  
            // Si la fecha eliminada es la seleccionada, restablecer `selectedDate`.
            if (this.selectedDate === this.matchDates[index]?.fecha) {
              this.selectedDate = '';
            }
  
            // Actualiza la fecha formateada si es necesario.
            this.updateFormattedDate();
  
            // Mostrar un mensaje de éxito al usuario (opcional).
            alert('Fecha y partidos eliminados correctamente.');
          },
          (error) => {
            console.error(`Error eliminando partido con ID ${partidoId}:`, error);
          }
        );
      });
    }
  }

  // Método para manejar cambios en la fecha seleccionada desde el input de calendario
  onDateChange(event: any) {
    this.selectedDate = event.target.value;
    this.updateFormattedDate();
  }

  addMatch(): void {
    const newMatch = {
      faseId: 1,
      fecha: this.selectedDate,
      tipoResultado: 'NO REALIZADO',
      marcadorEquipo1: 0,
      marcadorEquipo2: 0,
      equipo1: null,
      equipo2: null,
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
      },
      (error) => {
        console.error('Error al agregar partido:', error);
      }
    );
  }

  // Actualizar la fecha formateada en dd/MM/yy
  updateFormattedDate() {
    const transformedDate = this.datePipe.transform(this.selectedDate, 'dd/MM/yy');
    this.formattedDate = transformedDate !== null ? transformedDate : '';
  }

  openOptions(match: Match): void {
    const modalElement = document.getElementById('matchModal');
    const modal = new bootstrap.Modal(modalElement);
    console.log(match.id)
    this.gs.partidoId = match.id || 0 
    console.log(`Match guardada: ${match.equipo1Id} ${match.equipo2Id}`)
    this.gs.partidoFutbolDTO = match
    this.editarResultadoComponent?.ngOnInit()
    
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
