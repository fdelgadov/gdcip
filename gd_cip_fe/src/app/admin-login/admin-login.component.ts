import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthGoogleService } from '../auth-google.service'; //servicio de autenticación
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
    // Lógica de inicio de sesión con Facebook aquí
  }
}
