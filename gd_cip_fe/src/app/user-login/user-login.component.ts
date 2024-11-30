import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { GlobalService } from '../services/global.service';
import { AuthService } from '@auth0/auth0-angular';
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
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: ['', Validators.required]
    });
    this.auth.isAuthenticated$.subscribe(isAuthenticated => {
      if (isAuthenticated) {
        this.router.navigate(['/menu1']);
      }
    });
  }
  login_auth0() {
    // Redirige a la autenticación de Auth0
    this.auth.loginWithRedirect({
      authorizationParams: {
        redirect_uri: 'https://delicate-alpaca-f7990d.netlify.app/callback'
      }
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

