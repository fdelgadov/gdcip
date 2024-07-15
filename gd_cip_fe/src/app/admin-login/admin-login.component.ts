import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthGoogleService } from '../auth-google.service'; //servicio de autenticación de Google
import { FacebookService } from '../facebook.service';
import { UsuarioAdminService } from '../services/usuario-admin.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit {
  loginForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private service: UsuarioAdminService,
    private router: Router,
    private authGoogleService: AuthGoogleService,
    private facebookService: FacebookService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: [''],
      usuEmail: ['', Validators.required],
      usuContraseña: ['', Validators.required]
    });
  }

  onLogin(): void {
    const v = this.loginForm.value

    if (this.loginForm.valid) {
      // Lógica de inicio de sesión aquí
      console.log('Formulario de administrador válido', this.loginForm.value);
      
      let request;
      request = this.service.loginAdmin(v);
      request.subscribe((data) => {
        console.log(data);

        if (data != null){
          this.router.navigate(['/home'])
        }
      })
    } else {
      console.log('Formulario de administrador inválido');
    }
    
  }

  loginWithGoogle(): void {
    this.authGoogleService.loginAdmin(); // Usa el servicio de autenticación para iniciar sesión con Google
  }

  loginWithFacebook(): void {
    this.facebookService.login().then(userInfo => {
      console.log('Usuario logueado con Facebook:', userInfo);
      // Envía la información al backend si es necesario
      // this.sendToBackend(response.authResponse.accessToken);
    }).catch(error => {
      console.log('Error al iniciar sesión con Facebook:', error);
    });
  } 
  /* 
  sendToBackend(accessToken: string) {
    // Aquí puedes usar HttpClient para enviar el token al backend
    this.http.post('http://localhost:8080/api/auth/facebook', { accessToken })
      .subscribe(response => {
        console.log('Datos enviados al backend: ', { accessToken })
        console.log('Respuesta del servidor:', response);
      }, error => {
        console.error('Error al enviar el token al backend:', error);
      });
  }

  */
}
