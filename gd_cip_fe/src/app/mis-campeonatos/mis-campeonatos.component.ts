import { Component } from '@angular/core';

@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})
export class MisCampeonatosComponent {
  username= "juampe";
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
}
