import { Component } from '@angular/core';
import { FasesService } from '../services/SCrearCamp/fases.service';

@Component({
  selector: 'app-crear-campeonato',
  templateUrl: './crear-campeonato.component.html',
  styleUrls: ['./crear-campeonato.component.css']
})
export class CrearCampeonatoComponent {


  fases: any[] = [];

  constructor(private fasesService: FasesService) {}

  ngOnInit() {
    this.fasesService.getFases().subscribe(
      data => {
        this.fases = data;
      },
      error => {
        console.error('Error al obtener las gases:', error);
      }
    );
  }

  crearCampeonato() {
    // Lógica para crear el campeonato
    console.log('Campeonato creado');
  }


}
