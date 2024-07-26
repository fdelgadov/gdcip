import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PlayerService } from '../services/player.service';

interface Player {
  id?: number;
  name: string;
  shortName: string;
  position: string;
  number: string;
  document: string;
  birthDate: Date;
  phone: string;
}

@Component({
  selector: 'app-gestion-jugadores',
  templateUrl: './gestion-jugadores.component.html',
  styleUrls: ['./gestion-jugadores.component.css']
})

export class GestionJugadoresComponent implements OnInit {
  @ViewChild('playerDialog') playerDialog!: TemplateRef<any>;

  @Input() esAdministrador: boolean = true;

  players: Player[] = [];
  filteredPlayers: Player[] = [];
  searchTerm: string = '';
  playerForm: FormGroup;
  isEditing: boolean = false;
  currentPlayerId?: number;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private playerService: PlayerService
  ) {
    this.playerForm = this.fb.group({
      name: [''],
      shortName: [''],
      position: [''],
      number: [''],
      document: [''],
      birthDate: [''],
      phone: ['']
    });
  }

  ngOnInit(): void {
    this.loadPlayers();
  }

  loadPlayers(): void {
    this.playerService.getPlayers().subscribe(players => {
      console.log(players);
      this.players = players;
      this.filterPlayers();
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
    if (this.isEditing && this.currentPlayerId !== undefined) {
      const updatedPlayer: Player = { id: this.currentPlayerId, ...this.playerForm.value };
      this.playerService.updatePlayer(updatedPlayer).subscribe(() => {
        this.loadPlayers();
        this.dialog.closeAll();
      });
    } else {
      const newPlayer: Player = { ...this.playerForm.value };
      this.playerService.addPlayer(newPlayer).subscribe(() => {
        this.loadPlayers();
        this.dialog.closeAll();
      });
    }
  }

  closeDialog(): void {
    this.dialog.closeAll();
  }

  deletePlayer(): void {
    if (this.isEditing && this.currentPlayerId !== undefined) {
      this.playerService.deletePlayer(this.currentPlayerId).subscribe(() => {
        this.loadPlayers();
        this.dialog.closeAll();
      });
    }
  }

  filterPlayers(): void {
    this.filteredPlayers = this.players.filter(player =>
      player.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
}

