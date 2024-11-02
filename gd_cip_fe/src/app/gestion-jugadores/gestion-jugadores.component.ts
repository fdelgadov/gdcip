import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PlayerService } from '../services/player.service';
import { EquipoService, Equipo } from '../services/equipo.service';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { ConfirmationComponent } from '../confirmation/confirmation.component';
import { MatPaginator } from '@angular/material/paginator';  // Importar MatPaginator
import { MatTableDataSource } from '@angular/material/table';  // Importar MatTableDataSource
import {  ViewEncapsulation } from '@angular/core';
interface Player {
  id?: number;
  name: string;
  shortName: string; // BORRAR ATRIBUTO
  codCIP: number;
  position: string;
  number: string; // BORRAR ATRIBUTO
  codFam: string; 
  document: string;
  birthDate: Date;
  phone: string;
  email: string;  // Añadir email
  equipoID: number;  // Añadir equipoID
}

@Component({
  selector: 'app-gestion-jugadores',
  templateUrl: './gestion-jugadores.component.html',
  styleUrls: ['./gestion-jugadores.component.css'],
  encapsulation: ViewEncapsulation.None,
})

export class GestionJugadoresComponent implements OnInit {
  @ViewChild('playerDialog') playerDialog!: TemplateRef<any>;
  //Confirmación de guardado
  @ViewChild('confirmationPopup') confirmationPopup!: ConfirmationPopupComponent;
  @ViewChild('confirmationSuccess') confirmationSuccess!: ConfirmationComponent;

  //Confirmación de eliminación
  @ViewChild('confirmationDelete') confirmationDelete!: ConfirmationPopupComponent;
  @ViewChild('confirmationDeleteSuccess') confirmationDeleteSuccess!: ConfirmationComponent;
  @ViewChild(MatPaginator) paginator!: MatPaginator;  // Referencia al paginador

  dataSource = new MatTableDataSource<Player>([]); 

  posiciones = [
    { label: 'Delantero', value: 'delantero' },
    { label: 'Centrocampista', value: 'centrocampista' },
    { label: 'Defensa', value: 'defensa' },
    { label: 'Portero', value: 'portero' }
  ];

  selectedPlayer: any;

  @Input() esAdministrador: boolean = true;

  players: Player[] = [];
  equipos: Equipo[] = [];
  
  filteredPlayers: Player[] = [];
  searchTerm: string = '';
  
  selectedTeam: number | null = null;  // Nuevo: para manejar la selección de equipo

  playerForm: FormGroup;
  isEditing: boolean = false;
  currentPlayerId?: number;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private playerService: PlayerService,
    private equipoService: EquipoService
  ) {
    this.playerForm = this.fb.group({
      name: ['', Validators.required],
      shortName: [''], // BORRAR
      codCIP: ['', Validators.required],
      position: [''],
      number: [''], // BORRAR
      codFam: [''],
      document: [''],
      birthDate: [''],
      phone: [''],
      email: ['', [Validators.required, Validators.email]],  // Añadir email al formulario
      equipoID: [null, Validators.required]  // Añadir equipoID al formulario
    });
  }

  ngOnInit(): void {
    this.selectedTeam = null;  // Inicializar con 'Todos' seleccionado
    this.loadPlayers();
    this.loadEquipos();
  }
  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;  // Asigna el paginador después de que la vista ha sido inicializada
  }
  

  loadPlayers(): void {
    this.playerService.getPlayers().subscribe(players => {
      console.log(players);
      this.players = players;
      //this.players = players;
      this.dataSource.data = players;
      this.filterPlayers();
    });
  }
  
  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      console.log(equipos);
      this.equipos = equipos;
      // Ordenar alfabéticamente por el nombre del equipo
      this.equipos.sort((a, b) => a.nombre.localeCompare(b.nombre));
      
    });
  }

  openAddPlayerDialog(): void {
    this.isEditing = false;
    this.playerForm.reset();
    this.dialog.open(this.playerDialog);
  }

  openEditPlayerDialog(player: Player): void {
    this.isEditing = true;
    this.currentPlayerId = player.id;
    this.playerForm.patchValue(player);
    this.dialog.open(this.playerDialog);
  }

  savePlayer(): void {
    if (this.playerForm.invalid) {
      this.playerForm.markAllAsTouched();
      return;
    }
    
    this.confirmationPopup.show(); 
  }

  onConfirmSave(): void {
    if (this.isEditing && this.currentPlayerId !== undefined) {
      const updatedPlayer: Player = { id: this.currentPlayerId, ...this.playerForm.value };
      this.playerService.updatePlayer(updatedPlayer).subscribe(() => {
        this.loadPlayers();
        this.dialog.closeAll();
        this.confirmationSuccess.show();
      });
    } else {
      const newPlayer: Player = { ...this.playerForm.value };
      this.playerService.addPlayer(newPlayer).subscribe(() => {
        this.loadPlayers();
        this.dialog.closeAll();
        this.confirmationSuccess.show();
      });
    }
  }

  onCancelSave(): void {
    console.log('Cancelado');
    this.dialog.closeAll(); // Cierra todos los diálogos abiertos
    this.playerForm.reset(); // Restablece el formulario
    this.isEditing = false; // Resetea el estado de edición

  }

  deletePlayer(): void {
    if (this.isEditing && this.currentPlayerId !== undefined) {
      this.confirmationDelete.show();  // Muestra el popup de confirmación para eliminar
    }
  }
  
  onConfirmDelete(): void {
    if (this.isEditing && this.currentPlayerId !== undefined) {
      this.playerService.deletePlayer(this.currentPlayerId).subscribe(() => {
        this.loadPlayers();
        this.dialog.closeAll();
        this.confirmationDeleteSuccess.show();  // Muestra popup de éxito después de eliminar
      });
    }
  }

  onCancelDelete(): void {
    console.log('  cancelado');
  }

  closeDialog(): void {
    this.dialog.closeAll();
  }

  filterPlayers(): void {
    //this.filteredPlayers = this.players.filter(player =>
      //player.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    //);
    //this.dataSource.filter = this.searchTerm.trim().toLowerCase();
    const filteredPlayers = this.players.filter(player => {
      return (
        player.name.toLowerCase().includes(this.searchTerm.toLowerCase()) &&
        (this.selectedTeam ? player.equipoID === this.selectedTeam : true)
      );
    });
    this.dataSource.data = filteredPlayers;
    this.paginator.pageIndex = 0;  // Reinicia el índice de la página
  }
  
  filterByTeam(): void {
    if (this.selectedTeam === null) {
      // Mostrar todos los jugadores cuando se seleccione "Todos los equipos"
      //this.filteredPlayers = this.players;
      this.dataSource.data = this.players;  // Mostrar todos los jugadores si no se filtra por equipo
    } else {
// Filtrar los jugadores por el equipo seleccionado
//this.filteredPlayers = this.players.filter(player => player.equipoID === this.selectedTeam);      
   
  this.dataSource.data = this.players.filter(player => player.equipoID === this.selectedTeam);
    }
  }
}
