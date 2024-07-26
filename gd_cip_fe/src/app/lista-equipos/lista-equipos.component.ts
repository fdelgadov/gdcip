import { Component, OnInit, Input} from '@angular/core';
import { Router } from '@angular/router';
import { PlayerService } from '../services/player.service';
import { EquipoService } from '../services/equipo.service';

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

interface Equipo {
  id?: number,
  email: string,
  nombre: string,
  entrenador: string,
  grupoId: number,
  campeonatoId: number
}
  
@Component({
  selector: 'app-lista-equipos',
  templateUrl: './lista-equipos.component.html',
  styleUrls: ['./lista-equipos.component.css']
})
export class ListaEquiposComponent implements OnInit {

  @Input() esAdministrador: boolean = true;

  players: Player[] = [];
  equipos: Equipo[] = [];
  desplegablesEquipos: boolean[] = [];

  constructor(
    private playerService: PlayerService,
    private equipoService: EquipoService
  ) {  }
  
  ngOnInit(): void {
    this.loadPlayers();
    this.loadEquipos();
    
  
  }


  loadPlayers(): void {
    this.playerService.getPlayers().subscribe(players => {
      console.log(players);
      this.players = players;
    });
  }
  loadEquipos(): void {
    this.equipoService.getEquipos().subscribe(equipos => {
      console.log(equipos);
      this.equipos = equipos;
      this.desplegablesEquipos = new Array(this.equipos.length).fill(false);
      console.log(this.desplegablesEquipos);
    });
  }

  //Barra que se despliega al hacer click a un equipo ya sea para ver sus jugadores o editar caracteristicas de equipo
  desplegableEquipos = {
    edicion: false,
    listadoJugadores: false,
  };
  resetDesplegableEquipos() {
    Object.keys(this.desplegableEquipos).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.desplegableEquipos as {[key: string]: boolean})[key] = false;
    });
  }
  clickNombreEquipo(){
    if(this.desplegableEquipos.edicion == true){
      this.resetDesplegableEquipos();
      this.desplegableEquipos.listadoJugadores = true;
    }
    else if(this.desplegableEquipos.listadoJugadores == true){
      this.resetDesplegableEquipos();
    }
    else{
      this.desplegableEquipos.listadoJugadores = true;
    }
  }
  clickBotonEdicion(){
    if(this.desplegableEquipos.edicion == true){
      this.resetDesplegableEquipos();
    }
    else if(this.desplegableEquipos.listadoJugadores == true){
      this.resetDesplegableEquipos();
      this.desplegableEquipos.edicion = true;
    }
    else{
      this.desplegableEquipos.edicion = true;
    }
  }

  //Final del desplegable por equipos

  
  
}
