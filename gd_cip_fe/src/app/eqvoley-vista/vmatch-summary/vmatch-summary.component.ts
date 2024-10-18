import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GestInfoCampComponent } from 'src/app/gest-info-camp/gest-info-camp.component';

@Component({
  selector: 'app-vmatch-summary',
  templateUrl: './vmatch-summary.component.html',
  styleUrls: ['./vmatch-summary.component.css']
})
export class VmatchSummaryComponent {

  @Input() match: any;
  
  @Input()
  viewMode: string = 'user'; //Variable para cambiar de entre user y admin

  numColumnas: number = 5;
  columnas: number[] = [];

  constructor(
    public dialog: MatDialog)
     {
      this.ajustarColumnas();
     }


  ajustarColumnas(): void {
      // Generar columnas dinámicas
      this.columnas = Array(this.numColumnas).fill(0).map((x, i) => i + 1);
  }

  getColumnClass(index: number): string {
    // Alterna entre las clases 'columna-blanca' y 'columna-gris' dependiendo del índice
    return index % 2 === 0 ? 'columna-blanca' : 'columna-gris';
  }

  openModal() { //Solo abre el modal de cambiar estado (gest-info-camp), se supone que ahi debe de ir el modal hecho para editar los resultados del partido
    const dialogRef = this.dialog.open(GestInfoCampComponent, {
      width: '250px',
      data: { state: this.match.state }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.match.state = result;
      }
    });
  }
//Tambien pertenece al cambio de estado, que pertenece  a gest-info-camp
  getStateClass(state: string) {
    return {
      'no-realizado': state === 'NO REALIZADO',
      'en-vivo': state === 'EN VIVO',
      'finalizado': state === 'REALIZADO'
    };
  }
}
