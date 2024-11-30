import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-cuartos',
  templateUrl: './cuartos.component.html',
  styleUrls: ['./cuartos.component.css']
})
export class CuartosComponent {
  
  @Input() equipos: any[] = [];

  ngOnInit() {
    console.log('Equipos en Cuartos:', this.equipos);
  }

}
