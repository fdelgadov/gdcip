import { Component } from '@angular/core';
import { AuthGoogleService } from '../auth-google.service'; //servicio de autenticación
import { Router } from '@angular/router';
@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})
export class MisCampeonatosComponent {
  
  constructor(private authGoogleService: AuthGoogleService, private router: Router) {
    // Obteniendo datos de Google para el admin
    const data = JSON.stringify(this.authGoogleService.getProfile())
    console.log(data)
   }
  // Cerrando sesion de google  
  logOut() {
    this.authGoogleService.logoutAdmin()
    this.router.navigate(['user-login'])

  }
  ngOnInit(){
    
  }


  username= 'Juan';
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
}

