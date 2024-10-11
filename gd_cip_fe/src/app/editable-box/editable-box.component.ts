import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { PlayerService, Player } from '../services/player.service';
import { GlobalService } from '../services/global.service';
import { Alineacion } from '../services/equipo-vista.service';
import { AlineacionService } from '../services/alineacion.service';
import { reference } from '@popperjs/core';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-editable-box',
  templateUrl: './editable-box.component.html',
  styleUrls: ['./editable-box.component.css']
})
export class EditableBoxComponent implements OnInit {
  @Input() title: string = '';
  @Input() items: any[] = [];
  @Input() itemsEliminar: any[] = []
  @Input() isCardBox: boolean = false;
  @Input() isDisabled: boolean = false;
  @Input() golContra = 0;
  @Input() cambiaPuntaje = false; 
  @Input() numeroEquipo = 1
  @Input() flag = 0
  @Output() itemsChange = new EventEmitter<any[]>();
  @Output() onCambiarPuntaje = new EventEmitter<number>();
  @Output() onDisminuirPuntaje = new EventEmitter<number>();

  isOpen: boolean = false;
  players: Player[] = [];
  jugadorEntraId: number | null = null; // Selección del jugador que entra
  jugadorSaleId: number | null = null;
  equipoId = -1 


  constructor(
    private gs: GlobalService,
  ) {}

  ngOnInit() {
    console.log("ngOnInit()")
    this.loadPlayers()
    this.loadEquipoId()
  }

  //Carga anterior
  loadPlayers() {
    /*
    this.playerService.getPlayers().subscribe(players => {
      this.players = players;
    });
    */
    this.gs.jugadores$.subscribe(data => {
      this.players = data
      //this.players = data.filter((jugador: any) => jugador.equipoId === this.equipoId)
      //console.log("editable-box", this.players)
    })
  }
  //Version para alineacion
  /*loadPlayers() {
    
    this.playerService.getPlayers().subscribe(players => {
      this.players = players;
    });
    
    this.gs.jugadores$.subscribe(data => {
      this.players = data
      /*
      if(this.flag == 0) {
        //this.players = data.filter((jugador: any) => jugador.equipoId === this.equipoId)
        this.players = this.gs.alineacion1
      }
        */
      //console.log("editable-box", this.players)
    })
  }*/

  loadEquipoId(){
    if (this.numeroEquipo == 1)
      this.subscribeEquipoId('equipo1Id', this.gs.equipo1Id$)
    else
      this.subscribeEquipoId('equipo2Id', this.gs.equipo2Id$)
  }
  
  subscribeEquipoId(equiopIdProp: 'equipo1Id' | 'equipo2Id', equipoId$: Observable<void>){
    this.equipoId = this.gs.partidoFutbolDTO[equiopIdProp]
    equipoId$.subscribe(() => {
      this.equipoId = this.gs.partidoFutbolDTO[equiopIdProp]
      //console.log(`${equiopIdProp} actualizado`, this.equipoId)
      
      if (this.title == 'Alineación') {
        this.players = this.gs.getJugadores().filter((jugador: any) => jugador.equipoID == this.equipoId)
        console.log(`Jugadores ${equiopIdProp}`, this.players)
      }

      this.items.splice(0, this.items.length)
      this.updateItems()
    })

    // Redundante
    /*
    if (this.numeroEquipo == 1) {
      this.equipoId = this.gs.partidoFutbolDTO.equipo1Id
      this.gs.equipo1Id$.subscribe(() => {
        this.equipoId = this.gs.partidoFutbolDTO.equipo1Id
        console.log("equipo1Id actualizado", this.equipoId)

        this.items.splice(0, this.items.length)
        this.updateItems()
      })
    }
    else {
      this.equipoId = this.gs.partidoFutbolDTO.equipo2Id
      this.gs.equipo2Id$.subscribe(() => {
        this.equipoId = this.gs.partidoFutbolDTO.equipo2Id
        console.log("equipo2Id actualizado", this.equipoId)

        this.items.splice(0, this.items.length)
        this.updateItems()
      })
    }
    */
  }

  addItem() {
    if (this.isOpen == true) {
      this.toggle();
    }

    /* JULIO
    this.items.push(
      this.isCardBox
        ? { color: 1, description: '' } 
        : this.title === 'Sustituciones'
        ? { jugadorEntraId: null, jugadorSaleId: null }
        : { jugadorId: null, description: '' }
    );
    */

    this.items.push({
      partidoId: this.gs.partidoFutbolDTO.id,
      equipoId: this.equipoId,
      enContra: this.golContra
    })
    
    this.cambiaPuntaje ? this.onCambiarPuntaje.emit(this.equipoId) :

    console.log("items", this.items)

    this.updateItems();
  }

  removeItem(index: number) {
    this.itemsEliminar.push(this.items[index])
    this.items.splice(index, 1);
    this.updateItems();

    if (this.cambiaPuntaje) {
      this.onDisminuirPuntaje.emit(this.equipoId);  // Emitir el evento para ajustar el marcador
    }
  
    console.log(`items eliminados`, this.itemsEliminar)
  }

  updateItems() {
    this.itemsChange.emit(this.items);
  }

  toggle() {
    this.isOpen = !this.isOpen;
  }
  
  // Manejar cambios en las selecciones de jugador
  onPlayerChange(index: number, type: 'entra' | 'sale') {
    const jugador = this.items[index][type === 'entra' ? 'jugadorEntraId' : 'jugadorSaleId'];

    // Validar que no se seleccione el mismo jugador en ambas categorías
    if (this.items[index].jugadorEntraId === this.items[index].jugadorSaleId) {
      alert('No puedes seleccionar el mismo jugador que entra y sale.');
      this.items[index][type === 'entra' ? 'jugadorSaleId' : 'jugadorEntraId'] = null;
    }
    
    this.updateItems();
  }
  
  getCardClass(color: number): string {
    switch (color) {
      case 1: // Amarilla
        return 'card-icon-yellow';
      case 2: // Roja
        return 'card-icon-red';
      case 3: // Azul
        return 'card-icon-blue'; // Si estás usando el color azul
      default:
        return 'card-icon-yellow';
    }
  }

  changeCardType(index: number, increment: number) {
    const cardColors = [1, 2, 3]; // 1: Amarilla, 2: Roja, 3: Azul (si es aplicable)
    const currentColor = this.items[index].color;
    let newIndex = cardColors.indexOf(currentColor) + increment;
    if (newIndex < 0) {
      newIndex = cardColors.length - 1;
    } else if (newIndex >= cardColors.length) {
      newIndex = 0;
    }
    this.items[index].color = cardColors[newIndex];
    this.updateItems();
  }  

  onCipChange(idx: number){
    //console.log(`onCipChange(${idx})\nitems:`, this.items)
    let jugador: any
    if(this.players)
      jugador = this.players.find(jugador => jugador.codCIP === this.items[idx].codCIP)
      jugador = this.players.find(jugador => jugador.codCIP === this.items[idx].codCIP)
    if(jugador){
      this.items[idx].nombre = jugador.name
      this.items[idx].jugadorId = jugador.id
    }
    else this.items[idx].nombre = ''
  }
}
