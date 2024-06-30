import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CrearCampeonatoComponent } from '../crear-campeonato/crear-campeonato.component';

@Component({
  selector: 'app-categoria',
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.css']
})
export class CategoriaComponent {
  deportes: string[] = [
    'Fútbol',
    'Baloncesto',
    'Voley'
  ];

  constructor(public dialog: MatDialog) {}

  abrirModalCrearCampeonato(): void {
    // Abrir la modal para crear campeonato
    const dialogRef = this.dialog.open(CrearCampeonatoComponent);

    // Cerrar la modal actual de categorías después de abrir la siguiente modal
    dialogRef.afterClosed().subscribe(() => {
      //dialogRef.afterOpened(); // Cerrar la modal de categorías
    });
  }

  
}
