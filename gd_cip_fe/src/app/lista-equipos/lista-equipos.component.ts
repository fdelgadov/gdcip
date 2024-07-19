import { Component } from '@angular/core';

@Component({
  selector: 'app-lista-equipos',
  templateUrl: './lista-equipos.component.html',
  styleUrls: ['./lista-equipos.component.css']
})
export class ListaEquiposComponent {
  equipos = [
    { nombre: 'Equipo 1' },
    { nombre: 'Equipo 2' },
    { nombre: 'Equipo 3' },
    { nombre: 'Equipo 4' },
    { nombre: 'Equipo 5' },
    { nombre: 'Equipo 6' }, 
  ];
}
