import { Component } from '@angular/core';

@Component({
  selector: 'app-menu2',
  templateUrl: './menu2.component.html',
  styleUrls: ['./menu2.component.css']
})
export class Menu2Component {
  

  nameCampeonato= "Cachimbo"
  username= "juampe";
  nuevoCampeonatoOpen= true;
  isLoggedIn= true;
  esAdministrador = true;
  menuItems = {
    inicioMenu: true,
    clasificacionMenu: false,
  };

  resetMenuItems() {
    Object.keys(this.menuItems).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItems as {[key: string]: boolean})[key] = false;
    });
  }
}
