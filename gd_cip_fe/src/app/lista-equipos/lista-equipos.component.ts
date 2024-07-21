import { Component } from '@angular/core';

@Component({
  selector: 'app-lista-equipos',
  templateUrl: './lista-equipos.component.html',
  styleUrls: ['./lista-equipos.component.css']
})
export class ListaEquiposComponent {
  editarEquipo1 = false;
  equipos = [
    { nombre: 'Equipo 1' },
 
  ];
  
}
