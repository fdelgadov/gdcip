import { Component, OnInit } from '@angular/core';
import { AuthGoogleService } from '../auth-google.service'; //servicio de autenticación
import { Router } from '@angular/router';
import { UsuarioAdminService } from '../services/usuario-admin.service';
@Component({
  selector: 'app-mis-campeonatos',
  templateUrl: './mis-campeonatos.component.html',
  styleUrls: ['./mis-campeonatos.component.css']
})
export class MisCampeonatosComponent implements OnInit {
  
  constructor(
    private authGoogleService: AuthGoogleService,
    private router: Router,
    private service: UsuarioAdminService,
  ){}

  // Cerrando sesion de google  
  logOut() {
    this.authGoogleService.logoutAdmin()
    this.router.navigate(['user-login'])
  }

  ngOnInit(){
    // Obteniendo datos de Google para el admin
    const data = JSON.stringify(this.authGoogleService.getProfile())
    console.log(data)

    // googleProfile
    let gp = this.authGoogleService.getProfile();
    if(gp == null)
      return
    
    let request = this.service.getByEmail({
      "usuEmail": gp['email'],
    });
    request.subscribe((v) => {
      console.log(v)
      if(v == null){
        let aux = {
          "usuEmail": gp['email'],
          "usuNombre": gp['name']
        }
        this.service.insertAdmin(aux).subscribe();
      }
    })
  }


  username= 'Juan';
  nuevoCampeonatoOpen= false;
  isLoggedIn= false;
}
