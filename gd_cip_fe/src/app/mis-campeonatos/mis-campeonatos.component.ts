import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { CategoriaComponent } from '../categoria/categoria.component';
import { CrCampCatComponent } from '../cr-camp-cat/cr-camp-cat.component';

import { TipoCampService } from '../services/SCrearCamp/tipo-camp.service';
import { CampeonatoService } from '../services/SCrearCamp/campeonato.service';


@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})

export class MisCampeonatosComponent{
  username= "juampe";
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
  
  tiposCampeonato: any[] = [];

  constructor(public dialog: MatDialog, private tipoCampeonatoService: TipoCampService, private campeonatoService: CampeonatoService)  {}

  //Get a la base de datos de los tipos de campeonato
  ngOnInit() {
    this.tipoCampeonatoService.getTiposCampeonato().subscribe(
      data => {
        this.tiposCampeonato = data;
      },
      error => {
        console.error('Error al obtener los tipos de campeonatos:', error);
      }
    );
  }
  //Ventana modal categoria
  openCategoriaModal(): void {
    this.dialog.open(CategoriaComponent);
  }

  //Ventana modal cr-camp-cat
  openCrCampCatModal(tipo: any): void{
    const dialogRef = this.dialog.open(CrCampCatComponent, {
      data: { tipoCampeonato: tipo }
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('El diálogo se cerró con resultado:', result);
    });
  }
}