import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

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

export class GestionJugadoresComponent {
  @ViewChild('playerDialog') playerDialog!: TemplateRef<any>;

  players: Player[] = [];
  filteredPlayers: Player[] = [];
  searchTerm: string = '';
  playerForm: FormGroup;
  isEditing: boolean = false;
  currentPlayerId?: number;

  constructor(private fb: FormBuilder, private dialog: MatDialog) {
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
      const index = this.players.findIndex(p => p.id === this.currentPlayerId);
      this.players[index] = { id: this.currentPlayerId, ...this.playerForm.value };
    } else {
      const newPlayer: Player = {
        id: Date.now(),
        ...this.playerForm.value
      };
      this.players.push(newPlayer);
    }
    this.filterPlayers();
    this.dialog.closeAll();
  }

  closeDialog(): void {
    this.dialog.closeAll();
  }
  deletePlayer(): void {
    if (this.isEditing && this.currentPlayerId !== undefined) {
      this.players = this.players.filter(player => player.id !== this.currentPlayerId);
      this.filterPlayers();
    }
    this.dialog.closeAll();
  }

  filterPlayers(): void {
    this.filteredPlayers = this.players.filter(player => 
      player.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

}
