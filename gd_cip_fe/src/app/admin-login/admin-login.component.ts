import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthGoogleService } from '../auth-google.service'; //servicio de autenticación
@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit {
  loginForm!: FormGroup;

  constructor(private fb: FormBuilder, private authGoogleService: AuthGoogleService) {} // Inyecta el servicio de autenticación

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: ['', Validators.required],
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      // Lógica de inicio de sesión aquí
      console.log('Formulario de administrador válido', this.loginForm.value);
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
