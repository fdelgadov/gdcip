import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-user-login',
  templateUrl: './user-login.component.html',
  styleUrls: ['./user-login.component.css']
})
export class UserLoginComponent implements OnInit {
  loginForm!: FormGroup; 

  constructor(private fb: FormBuilder, private router: Router) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: ['', Validators.required]
    });
  }

  onLogin(): void {
    if (this.loginForm.valid) {
      // Lógica de inicio de sesión aquí
      console.log('Formulario de usuario válido', this.loginForm.value);
    } else {
      console.log('Formulario de usuario inválido');
    }
  }
}

