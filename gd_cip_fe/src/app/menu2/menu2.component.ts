import { Input } from '@angular/core';
import { Route, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GlobalService } from '../services/global.service';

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
  esAdministrador = this.gs.adminView;
  vistapartidoisopen = false;
  menuItems = {
    inicioMenu: true,
    clasificacionMenu: false,

  };
  
  menuItemsCenter = {
    vistaPartido: false,
    vistaClasificacion: true,
  };


  constructor(
    private router: Router,
    private gs: GlobalService,
  ) {}

  /*
  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.esAdministrador = params['esAdministrador'] === 'true';
    });
  }
  */

  resetMenuItems() {
    Object.keys(this.menuItems).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItems as {[key: string]: boolean})[key] = false;
    });
  }

  resetMenuItemCenter() {
    Object.keys(this.menuItemsCenter).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItemsCenter as {[key: string]: boolean})[key] = false;
    });
  }

  onVistaPartidoOpen() {
    this.resetMenuItemCenter();
    this.menuItemsCenter.vistaPartido = true;
  }

  toMenu1(){
    this.router.navigate(["/menu1"])
  }
}
