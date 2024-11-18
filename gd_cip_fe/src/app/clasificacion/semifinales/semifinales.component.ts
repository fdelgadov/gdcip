import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-semifinales',
  templateUrl: './semifinales.component.html',
  styleUrls: ['./semifinales.component.css']
})
export class SemifinalesComponent {
  @Input() equipos: any[] = [];

  ngOnInit() {
    console.log('Equipos en semifinales:', this.equipos);
  }
}
