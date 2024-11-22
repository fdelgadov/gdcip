import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-voctavos',
  templateUrl: './voctavos.component.html',
  styleUrls: ['./voctavos.component.css']
})
export class VOctavosComponent {
  @Input() equipos: any[] = [];

  ngOnInit() {
    console.log('Equipos en Octavos:', this.equipos);
  }
}
