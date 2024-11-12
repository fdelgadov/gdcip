import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { GlobalService } from '../services/global.service';

@Component({
  selector: 'app-user-login',
  templateUrl: './user-login.component.html',
  styleUrls: ['./user-login.component.css']
})
export class UserLoginComponent implements OnInit {
  loginForm!: FormGroup; 

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private service: UsuarioService,
    private gs: GlobalService,
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: ['', Validators.required]
    });
  }

  onLogin(): void {
    const v = this.loginForm.value

    if (this.loginForm.valid) {
      // Lógica de inicio de sesión aquí
      console.log('Formulario de usuario válido', this.loginForm.value);

      let request;
      request = this.service.findByCip(v.cip)
      request.subscribe((data) => {
        console.log(data);

        if(data != null){
          this.router.navigate(['/menu1'])
          this.gs.adminView = false
          this.gs.nombreUsuario = data.nombre
        }
      })
    } else {
      console.log('Formulario de usuario inválido');
    }
  }
}

