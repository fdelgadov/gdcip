import { Component } from '@angular/core';
import { AuthGoogleService } from '../auth-google.service'; //servicio de autenticación
@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})
export class MisCampeonatosComponent {
  
  constructor(private authGoogleService: AuthGoogleService) {
    // Obteniendo datos de Google para el admin
    const data = JSON.stringify(this.authGoogleService.getProfile())
    console.log(data)
   }
  // Cerrando sesion de google  
  logOut() {
    this.authGoogleService.logoutAdmin()
  }
  ngOnInit(){
    
  }


  username= 'Juan';
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
}

