import { Component } from '@angular/core';

@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})
export class MisCampeonatosComponent {
  username= "juampe";
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
  listCampeonatos= false;
  campeonatosCreados = [
    { id: 1, nombre: 'Campeonato 1' },
    { id: 2, nombre: 'Campeonato 2' },
    // Agrega más objetos según sea necesario
  ];
}
