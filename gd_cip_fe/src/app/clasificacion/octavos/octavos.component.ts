import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-octavos',
  templateUrl: './octavos.component.html',
  styleUrls: ['./octavos.component.css']
})
export class OctavosComponent {
  @Input() equipos: any[] = [];

  ngOnInit() {
    console.log('Equipos en octavos:', this.equipos);
  }
}
