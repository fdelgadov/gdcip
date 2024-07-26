import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { PlayerService, Player } from '../services/player.service';

@Component({
  selector: 'app-editable-box',
  templateUrl: './editable-box.component.html',
  styleUrls: ['./editable-box.component.css']
})
export class EditableBoxComponent implements OnInit {
  @Input() title: string = '';
  @Input() items: any[] = [];
  @Input() isCardBox: boolean = false;
  @Output() itemsChange = new EventEmitter<any[]>();
  isOpen: boolean = false;
  players: Player[] = [];

  constructor(private playerService: PlayerService) {}

  ngOnInit() {
    this.loadPlayers();
  }

  loadPlayers() {
    this.playerService.getPlayers().subscribe(players => {
      this.players = players;
    });
  }

  addItem() {
    if (this.isOpen == true) {
      this.toggle();
    }
    this.items.push(
      this.isCardBox
        ? { type: 'amarilla', description: '' }
        : this.title === 'Sustituciones'
        ? { jugadorEntranteId: null, jugadorSalienteId: null }
        : { jugadorId: null, description: '' }
    );
    this.updateItems();
  }

  updateItems() {
    this.itemsChange.emit(this.items);
  }

  toggle() {
    this.isOpen = !this.isOpen;
  }

  getCardClass(type: string): string {
    switch (type) {
      case 'amarilla':
        return 'card-icon-yellow';
      case 'roja':
        return 'card-icon-red';
      case 'dobleAmarilla':
        return 'card-icon-double-yellow';
      default:
        return '';
    }
  }

  changeCardType(index: number, increment: number) {
    const cardTypes = ['amarilla', 'dobleAmarilla', 'roja'];
    const currentType = this.items[index].type;
    let newIndex = cardTypes.indexOf(currentType) + increment;
    if (newIndex < 0) {
      newIndex = cardTypes.length - 1;
    } else if (newIndex >= cardTypes.length) {
      newIndex = 0;
    }
    this.items[index].type = cardTypes[newIndex];
    this.updateItems();
  }
}
