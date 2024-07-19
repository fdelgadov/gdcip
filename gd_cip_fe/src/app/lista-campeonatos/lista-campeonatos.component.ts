import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';



@Component({
  selector: 'app-lista-campeonatos',
  templateUrl: './lista-campeonatos.component.html',
  styleUrls: ['./lista-campeonatos.component.css']
})
export class ListaCampeonatosComponent {

  constructor(private router: Router) {}

  navigateToMenu2() {
    this.router.navigate(['/menu2']);
  }
  editarCampeonato1 = false;
  campeonatos = [
    { nombre: 'Campeonato 1' },
    { nombre: 'Campeonato 2' },
    { nombre: 'Campeonato 3' },
    { nombre: 'Campeonato 4' },
    { nombre: 'Campeonato 5' },
    { nombre: 'Campeonato 6' }, 
  ];
  

}
