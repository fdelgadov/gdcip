import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GestInfoCampComponent } from 'src/app/gest-info-camp/gest-info-camp.component';

@Component({
  selector: 'app-match-summary',
  templateUrl: './match-summary.component.html',
  styleUrls: ['./match-summary.component.css']
})
export class MatchSummaryComponent {
  @Input() match: any;
  
  @Input()
  viewMode: string = 'user';

  constructor(public dialog: MatDialog) {}


  openModal() {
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

  getStateClass(state: string) {
    return {
      'no-realizado': state === 'No realizado',
      'en-vivo': state === 'En vivo',
      'finalizado': state === 'Finalizado'
    };
  }

}
