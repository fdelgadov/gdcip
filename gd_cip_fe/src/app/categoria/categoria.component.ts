import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CrearCampeonatoComponent } from '../crear-campeonato/crear-campeonato.component';
import { DeporteService } from '../services/SCrearCamp/deporte.service';

@Component({
  selector: 'app-categoria',
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.css']
})
export class CategoriaComponent {
  deportes: any[] = [];

  constructor(private deporteService: DeporteService, public dialog: MatDialog) {}
  
  //Datos de deporte
  ngOnInit() {
    this.deporteService.getDeportes().subscribe(data => {
      this.deportes = data;
    });
  }

  abrirModalCrearCampeonato(): void {
    // Abrir la modal para crear campeonato
    const dialogRef = this.dialog.open(CrearCampeonatoComponent);

    // Cerrar la modal actual de categorías después de abrir la siguiente modal
    dialogRef.afterClosed().subscribe(() => {
      //dialogRef.afterOpened(); // Cerrar la modal de categorías
    });
  }

  
}
