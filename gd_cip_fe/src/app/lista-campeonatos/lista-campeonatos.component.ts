import { Component, OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { ListaCampeonatosService } from '../services/lista-campeonatos.service';

export interface Campeonato {
  idCamp: number;
  nombreCamp: string;
  tipoCampeonato: number;
}

@Component({
  selector: 'app-lista-campeonatos',
  templateUrl: './lista-campeonatos.component.html',
  styleUrls: ['./lista-campeonatos.component.css']
})
export class ListaCampeonatosComponent implements OnInit{

  campeonatos: Campeonato[] = [];

  constructor(
    private router: Router,
    private listaCampeonatosService: ListaCampeonatosService
  ) {}

  ngOnInit(): void {
    this.cargarCampeonatos();

  }

  navigateToMenu2() {
    this.router.navigate(['/menu2']);
  }
  
  cargarCampeonatos(): void {
    this.listaCampeonatosService.getCampeonatos().subscribe((campeonatos) => {
      this.campeonatos = campeonatos;
      console.log(this.campeonatos); // Verifica los datos recibidos en la consola
    }, error => {
      console.error('Error al cargar campeonatos:', error);
    });
  }
  

}
