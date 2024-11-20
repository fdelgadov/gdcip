import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CampeonatoCategorias, CampeonatoCategoriasService } from '../services/campeonato-categorias.service';

@Component({
  selector: 'app-menu-campeonato-categorias',
  templateUrl: './menu-campeonato-categorias.component.html',
  styleUrls: ['./menu-campeonato-categorias.component.css']
})
export class MenuCampeonatoCategoriasComponent implements OnInit {
  idCampeonato!: number;
  campeonato!: CampeonatoCategorias; // Variable para almacenar el campeonato

  constructor(
    private route: ActivatedRoute,
    private campeonatoCategoriasService: CampeonatoCategoriasService
  ) {}

  ngOnInit(): void {
    // Obtener el parámetro 'id' de la URL
    this.route.queryParams.subscribe(params => {
      this.idCampeonato = +params['id']; // Convertir el id a número
      console.log(`ID recibido: ${this.idCampeonato}`);

      // Cargar el campeonato con el id recibido
      this.cargarCampeonato(this.idCampeonato);
    });
  }

  cargarCampeonato(id: number): void {
    this.campeonatoCategoriasService.findById(id).subscribe({
      next: (campeonato) => {
        this.campeonato = campeonato;
        console.log('Campeonato cargado:', this.campeonato);
      },
      error: (err) => {
        console.error('Error al cargar el campeonato:', err);
      }
    });
  }
}
