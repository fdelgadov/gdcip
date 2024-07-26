import { Component } from '@angular/core';
import { GlobalService } from '../services/global.service';

@Component({
  selector: 'app-menu1',
  templateUrl: './menu1.component.html',
  styleUrls: ['./menu1.component.css']
})
export class Menu1Component {
  username= this.gs.nombreUsuario;
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;

  esAdministrador = this.gs.adminView;

  menuItems = {
    misCampeonatosMenu: true,
    registroEquiposMenu: false,
    registroJugadoresMenu: false,
  };

  constructor(
    private gs: GlobalService,
  ){}

  resetMenuItems() {
    Object.keys(this.menuItems).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItems as {[key: string]: boolean})[key] = false;
    });
  }

}
