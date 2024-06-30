import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CategoriaComponent } from '../categoria/categoria.component';

@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})

export class MisCampeonatosComponent {
  username= "juampe";
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;


  constructor(public dialog: MatDialog) {}

  openCategoriaModal(): void {
    this.dialog.open(CategoriaComponent);
  }

}