import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { PartidosService } from '../services/partidos.service';

declare var bootstrap: any;

interface Match {
  team1: string;
  team1Icon?: string;
  score1: number;
  team2: string;
  team2Icon?: string;
  score2: number;
  group: string;
  status: string;
}

interface MatchDate {
  fecha: string;
  partidos: Match[];
}


@Component({
  selector: 'app-tabla-partidos',
  templateUrl: './tabla-partidos.component.html',
  styleUrls: ['./tabla-partidos.component.css']
})
export class TablaPartidosComponent implements OnInit {
  matchDates: MatchDate[] = [];
  selectedDate: string = '';
  @Output() onVistaPartidoOpen = new EventEmitter <void> (); 
  
  constructor(private partidosService: PartidosService) { }

  ngOnInit(): void {
    this.loadMatches();
  }

  loadMatches(): void {
    this.partidosService.getPartidos().subscribe(data => {
      console.log(data);
      const groupedMatches = this.groupMatchesByDate(data);
      this.matchDates = groupedMatches;
      if (this.matchDates.length > 0) {
        this.selectedDate = this.matchDates[0].fecha;
      }
    });
  }

  groupMatchesByDate(data: any): MatchDate[] {
    const matchesByDate: { [key: string]: Match[] } = {};

    data.forEach((item: any) => {
      const fecha = item.fecha;
      if (!matchesByDate[fecha]) {
        matchesByDate[fecha] = [];
      }

      matchesByDate[fecha].push({
        team1: item.equipo1.nombre,
        team1Icon: '', // Puedes asignar la URL del icono si está disponible
        score1: item.marcadorEquipo1,
        team2: item.equipo2.nombre,
        team2Icon: '', // Puedes asignar la URL del icono si está disponible
        score2: item.marcadorEquipo2,
        group: item.equipo1.grupoId, // Ajusta esto según los datos recibidos
        status: item.tipoResultado
      });
    });

    return Object.keys(matchesByDate).map(fecha => ({
      fecha,
      partidos: matchesByDate[fecha]
    }));
  }

  onDateChange(event: any): void {
    this.selectedDate = event.target.value;
  }
  addMatch(): void {
    const newMatch = {
      equipo1: { 
        id: 1, 
        nombre: 'Equipo 1', 
        email: 'equipo1@correo.com',
        entrenador: 'Entrenador 1',
        grupoId: 1,
        campeonatoId: 1 
      },
      equipo2: { 
        id: 2, 
        nombre: 'Equipo 2', 
        email: 'equipo2@correo.com',
        entrenador: 'Entrenador 2',
        grupoId: 1,
        campeonatoId: 1 
      },
      fecha: this.selectedDate, // Asegúrate de que `this.selectedDate` esté en el formato correcto "dd/MM/yyyy"
      tipoResultado: 'NO REALIZADO',
      id: 1 // Asigna el ID según sea necesario
    };
  
    this.partidosService.addPartido(newMatch).subscribe(response => {
      const match: Match = {
        team1: newMatch.equipo1.nombre,
        team1Icon: '', // Coloca la URL del icono del equipo o déjalo vacío
        score1: 0, // Ajusta el marcador según sea necesario
        team2: newMatch.equipo2.nombre,
        team2Icon: '', // Coloca la URL del icono del equipo o déjalo vacío
        score2: 0, // Ajusta el marcador según sea necesario
        group: 'Grupo X', // Ajusta esto según los datos recibidos
        status: newMatch.tipoResultado
      };
  
      const selectedDateMatches = this.matchDates.find(date => date.fecha === this.selectedDate);
      if (selectedDateMatches) {
        selectedDateMatches.partidos.push(match);
      } else {
        this.matchDates.push({
          fecha: this.selectedDate,
          partidos: [match]
        });
      }
    }, error => {
      console.error('Error al agregar partido:', error);
    });
  }
  
  openOptions(match: Match) {
    const modalElement = document.getElementById('matchModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }

  openTeamModal() {
    const modalElement = document.getElementById('teamModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }

  onVistaPartido(){
    this.onVistaPartidoOpen.emit();
  }

  

}
