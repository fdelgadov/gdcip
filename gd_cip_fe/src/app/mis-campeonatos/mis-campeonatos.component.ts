import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CategoriaComponent } from '../categoria/categoria.component';
import { TipoCampService } from '../services/SCrearCamp/tipo-camp.service';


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

  constructor(public dialog: MatDialog, private tipoCampeonatoService: TipoCampService) {}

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

  //Ventana modal
  openCategoriaModal(): void {
    this.dialog.open(CategoriaComponent);
  }

}