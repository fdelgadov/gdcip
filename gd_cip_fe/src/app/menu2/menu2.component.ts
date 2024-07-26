import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs'; // Importa Subscription de rxjs
import { RolUsuarioService } from '../rol-usuario.service';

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
  esAdministrador = false;

  private subscription!: Subscription;


  menuItems = {
    inicioMenu: true,
    clasificacionMenu: false,
  };
  
  constructor(private route: ActivatedRoute, private rolUsuarioService: RolUsuarioService) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.esAdministrador = params['esAdministrador'] === 'true';
    });
    this.subscription = this.rolUsuarioService.esAdministrador$.subscribe(esAdministrador => {
      this.esAdministrador = esAdministrador;
    });
  }

  resetMenuItems() {
    Object.keys(this.menuItems).forEach((key: string) => {
      // Afirmación de tipo como índice del objeto menuItems
      (this.menuItems as {[key: string]: boolean})[key] = false;
    });
  }
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
