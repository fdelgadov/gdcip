import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})
export class MisCampeonatosComponent {
  @Input() campeonatos: any[] = [];
  username= "juampe";
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
  listCampeonatos= false;
  
  
  campeonatosCreados = [
    { id: 1, nombre: 'Campeonato 1' },
    { id: 2, nombre: 'Campeonato 2' },
    // Agrega más objetos según sea necesario
    
  ];
  ngOnInit() {
    this.campeonatos = this.campeonatos || []; // Asegúrate de tener un valor predeterminado
  }
}
