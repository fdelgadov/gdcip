import { Component, OnInit } from '@angular/core'; 
import { MatDialog } from '@angular/material/dialog'; 
import { MenuCampeonatoComponent } from '../menu-campeonato/menu-campeonato.component'; 


/*
- Hasta donde pude revisar, las tablas se generan recibiendo todos estos requisitos: 
        .nombre del equipo(obligatorio), 
        .añadir jugadores(mas que todo para que se actualizen los resultados a los valores de la tabla sobre todo goles)
        .sin grupos
        .Los datos de la tabla se actualizan al momento de que el partido este en un estado de finalizado.
        .Los equipos escalan en la tabla, segun los resultados del partido
        .Todos empiezan en 0
        .
*/

// Interfaz que define la estructura de un equipo
interface Team {
  position: number; // Posición del equipo : entero
  team: string; // Nombre del equipo : String
  pts: number; // Puntos : Entero
  j: number; // Juegos jugados : Entero
  g: number; // Juegos ganados : Entero
  e: number; // Juegos empatados : Entero
  p: number; // Juegos perdidos : Entero
  gf: number; // Goles a favor :  Entero
  gc: number; // Goles en contra : Entero
  dif: number; // Diferencia de goles: Entero positivo y negativo
}

// Interfaz que define la estructura de un grupo
interface Group {
  name: string; // Nombre del grupo
  teams: Team[]; // Lista de equipos en el grupo
}

// Interfaz que define la estructura de un partido
interface Match {
  team1: string; // Equipo 1
  team2: string; // Equipo 2
}

@Component({
  selector: 'app-clasificacion', 
  templateUrl: './clasificacion.component.html', 
  styleUrls: ['./clasificacion.component.css'] 
})

export class ClasificacionComponent implements OnInit {
  
  selectedView: string = 'admin'; //Variable definida en admin, para cambiar entre los valores

  displayedColumns: string[] = ['position', 'team', 'pts', 'j', 'g', 'e', 'p', 'gf', 'gc', 'dif']; // Columnas a mostrar en la tabla
  isGrouped: boolean = false; // Estado para determinar si se agrupan los equipos
  selectedPhase: string = '1'; // Fase seleccionada por defecto

  // Grupos de equipos distribuidos segun su grupo
  groups: Group[] = [
    {
      name: 'GRUPO A',
      teams: [
        { position: 1, team: 'eq 1', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
        { position: 2, team: 'eq 2', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 }
        
      ]
    },
    {
      name: 'GRUPO B',
      teams: [
        { position: 1, team: 'eq 3', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
        { position: 2, team: 'eq 4', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 }
        
      ]
    }
  ];

  // Datos de todos los equipos en la Tabla clasificacion
  allTeamsDataSource = [
    { position: 1, team: 'eq 1', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
    { position: 2, team: 'eq 2', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
    { position: 3, team: 'eq 3', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 },
    { position: 4, team: 'eq 4', pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dif: 0 }
  ];

  semiFinalMatches: Match[] = []; // Array para almacenar partidos de semifinal
  finalMatch: Match = { team1: '', team2: '' }; // Objeto para almacenar el partido final

  constructor(public dialog: MatDialog) {} // Constructor que inyecta MatDialog

  ngOnInit(): void {
    this.updatePhaseData(); // Actualiza los datos de la fase al inicializar
  }

  
  // Método que se llama al cambiar de fase
  onPhaseChange(event: any) {
    this.selectedPhase = event.target.value;
    this.updatePhaseData();
  }

  // Método para alternar agrupación
  toggleGroup(event: any) {
    this.isGrouped = event.checked; // Cambia el estado de agrupación
  }

  // Método para abrir el menú del campeonato
  openMenuCampeonato() {
    this.dialog.open(MenuCampeonatoComponent); // Abre el diálogo del menú
  }

  // Actualiza los datos según la fase seleccionada
  updatePhaseData() {
    if (this.selectedPhase === '2') {
      const topTeams = this.groups.map(group => group.teams[0].team); // Obtiene los mejores equipos de cada grupo
      this.semiFinalMatches = [
        { team1: topTeams[0], team2: topTeams[1] }, // Define partidos de semifinal
        { team1: topTeams[2], team2: topTeams[3] }
      ];
      this.finalMatch = { team1: '', team2: '' }; // Resetea el partido final
    }
  }

  // Método que se llama al hacer clic en una fila de la tabla
  onRowClick(row: Team): void {
    console.log('Fila clickeada:', row); // Muestra en consola la fila clickeada
  }


  onRadioChange(event: Event) {
    const inputElement = event.target as HTMLInputElement;
    this.selectedView = inputElement.value;
  }
}
