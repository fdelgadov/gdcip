import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../services/usuario.service';
import { GlobalService } from '../services/global.service';
import { AuthService } from '@auth0/auth0-angular';
import { RoleService } from '../services/role.service';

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
    public auth: AuthService,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.auth.isAuthenticated$.subscribe(isAuthenticated => {
      if (isAuthenticated) {
        this.router.navigate(['/menu1']);
      }
    });
  }

  onLogin(): void {
    const v = this.loginForm.value;

    if (this.loginForm.valid) {

    } else {
      console.log('Formulario de usuario inválido');
    }
  }

  logout(): void {
  }
}
