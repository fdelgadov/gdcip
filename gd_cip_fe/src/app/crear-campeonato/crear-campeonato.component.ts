import { Component } from '@angular/core';

@Component({
  selector: 'app-crear-campeonato',
  templateUrl: './crear-campeonato.component.html',
  styleUrls: ['./crear-campeonato.component.css']
})
export class CrearCampeonatoComponent {
  
  constructor() {}

  crearCampeonato() {
    // Lógica para crear el campeonato
    console.log('Campeonato creado');
  }


}
