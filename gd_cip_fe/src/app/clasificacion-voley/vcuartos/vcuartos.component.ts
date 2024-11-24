import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-vcuartos',
  templateUrl: './vcuartos.component.html',
  styleUrls: ['./vcuartos.component.css']
})
export class VCuartosComponent {

  @Input() equipos: any[] = [];

  ngOnInit() {
    console.log('Equipos en Cuartos:', this.equipos);
  }
}
