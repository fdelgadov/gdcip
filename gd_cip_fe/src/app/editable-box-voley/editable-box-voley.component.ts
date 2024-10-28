import { Component , Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges} from '@angular/core';
import { Player } from '../services/player.service';
import { GlobalService } from '../services/global.service';

@Component({
  selector: 'app-editable-box-voley',
  templateUrl: './editable-box-voley.component.html',
  styleUrls: ['./editable-box-voley.component.css']
})
export class EditableBoxVoleyComponent implements OnInit, OnChanges {
  @Input() title: string = '';
  @Input() items: any[] = [];
  @Input() itemsEliminar: any[] = []
  @Input() isDisabled: boolean = false;
  @Input() golContra = 0;
  @Input() cambiaPuntaje = false; 
  @Input() numeroEquipo = 1
  @Input() tipoEditable = 0
  @Output() itemsChange = new EventEmitter<any[]>();
  @Output() onCambiarPuntaje = new EventEmitter<number>();
  @Output() onDisminuirPuntaje = new EventEmitter<number>();

  isOpen: boolean = true;
  players: Player[] = [];
  jugadorEntraId: number | null = null; // Selección del jugador que entra
  jugadorSaleId: number | null = null;
  equipoId = -1 
  tipoEditableBox = this.gs.tipoEditableBox
  
  constructor(
    private gs: GlobalService,
  ) {}

  ngOnInit(): void {
    console.log("EditableBoxVoleyComponent.ngOnInit()", this.items)
    //this.loadTestPlayers();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items']){
      this.items = changes['items'].currentValue || []
      console.log("ngOnChanges", this.items)
    }
  }

  loadTestPlayers() {
    const TestPlayers : Player [] = [{
      id: 1,
      email: "juan.perez@example.com",
      name: "Juan Pérez",
      shortName: "J. Pérez",
      codCIP: 12345,
      position: "Defensa",
      number: '1',
      codFam: "F001",
      document: "DNI12345678",
      birthDate: new Date("1990-05-15"),
      phone: "987654321",
      equipoID: 1
    },
    {
      id: 2,
      email: "luis.garcia@example.com",
      name: "Luis García",
      shortName: "L. García",
      codCIP: 67890,
      position: "Delantero",
      number:'2',
      codFam: "F002",
      document: "DNI87654321",
      birthDate: new Date("1992-08-20"),
      phone: "987654322",
      equipoID: 2
    },
    {
      id: 3,
      email: "ana.rodriguez@example.com",
      name: "Ana Rodríguez",
      shortName: "A. Rodríguez",
      codCIP: 54321,
      position: "Mediocampista",
      number:'3',
      codFam: "F003",
      document: "DNI11223344",
      birthDate: new Date("1988-11-25"),
      phone: "987654323",
      equipoID: 3
    }]

    this.players = TestPlayers
  }
  
  addItem() {
    if (this.isOpen == true) {
      this.toggle();
    }

    /* this.items.push({
      partidoId: this.gs.partidoFutbolDTO.id,
      equipoId: this.equipoId,
      enContra: this.golContra
    }) */
    
    this.cambiaPuntaje ? this.onCambiarPuntaje.emit(this.equipoId) :

    console.log("items", this.items)

    this.updateItems();
  }

  removeItem(index: number) {
    this.itemsEliminar.push(this.items[index])
    this.items.splice(index, 1);
    this.updateItems();
    console.log(`items eliminados`, this.itemsEliminar)
  }

  updateItems() {
    this.itemsChange.emit(this.items);
  }

  onCipChange(idx: number){
    let jugador: any
    if(this.players)
      jugador = this.players.find(jugador => jugador.codCIP === this.items[idx].codCIP)
    if(jugador){
      this.items[idx].nombre = jugador.name
      this.items[idx].jugadorId = jugador.id
    }
    else this.items[idx].nombre = ''
  }

  toggle() {
    this.isOpen = !this.isOpen;
  }
}
