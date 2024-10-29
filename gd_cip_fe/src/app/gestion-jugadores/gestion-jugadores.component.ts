import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PlayerService } from '../services/player.service';
import { EquipoService, Equipo } from '../services/equipo.service';
import { ConfirmationPopupComponent } from '../confirmation-popup/confirmation-popup.component';
import { ConfirmationComponent } from '../confirmation/confirmation.component';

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
  styleUrls: ['./gestion-jugadores.component.css']
})

export class GestionJugadoresComponent implements OnInit {
  @ViewChild('playerDialog') playerDialog!: TemplateRef<any>;
  //Confirmación de guardado
  @ViewChild('confirmationPopup') confirmationPopup!: ConfirmationPopupComponent;
  @ViewChild('confirmationSuccess') confirmationSuccess!: ConfirmationComponent;

  //Confirmación de eliminación
  @ViewChild('confirmationDelete') confirmationDelete!: ConfirmationPopupComponent;
  @ViewChild('confirmationDeleteSuccess') confirmationDeleteSuccess!: ConfirmationComponent;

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
  

  loadPlayers(): void {
    this.playerService.getPlayers().subscribe(players => {
      console.log(players);
      this.players = players;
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
    this.filteredPlayers = this.players.filter(player =>
      player.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
  
  filterByTeam(): void {
    if (this.selectedTeam === null) {
      // Mostrar todos los jugadores cuando se seleccione "Todos los equipos"
      this.filteredPlayers = this.players;
    } else {
      // Filtrar los jugadores por el equipo seleccionado
      this.filteredPlayers = this.players.filter(player => player.equipoID === this.selectedTeam);
    }
  }
}
