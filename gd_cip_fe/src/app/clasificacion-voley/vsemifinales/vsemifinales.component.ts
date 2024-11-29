import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-vsemifinales',
  templateUrl: './vsemifinales.component.html',
  styleUrls: ['./vsemifinales.component.css']
})
export class VSemifinalesComponent {
  @Input() equipos: any[] = [];

  ngOnInit() {
    console.log('Equipos en Semifinales:', this.equipos);
  }
}
