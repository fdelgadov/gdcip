import { Component } from '@angular/core';

@Component({
  selector: 'app-menu1',
  templateUrl: './menu1.component.html',
  styleUrls: ['./menu1.component.css']
})
export class Menu1Component {
  username= "juampe";
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;

  esAdministrador = true;

  menuItems = {
    misCampeonatosMenu: true,
    registroEquiposMenu: false,
    registroJugadoresMenu: false,
  };

  resetMenuItems() {
    Object.keys(this.menuItems).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItems as {[key: string]: boolean})[key] = false;
    });
  }

}
