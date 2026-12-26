import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GlobalService } from '../../../services/util/global.service';
import { AuthService as Auth0AuthService } from '@auth0/auth0-angular';
import { AuthService } from '../../../core/auth/services/auth.service';

@Component({
  selector: 'app-user-login',
  templateUrl: './user-login.component.html',
  styleUrls: ['./user-login.component.css']
})
export class UserLoginComponent implements OnInit {
  loginForm!: FormGroup;
  errorMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private gs: GlobalService,
    public auth0: Auth0AuthService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      cip: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.auth0.isAuthenticated$.subscribe(isAuthenticated => {
      if (isAuthenticated) {
        this.router.navigate(['/home']);
      }
    });
  }

  onLogin(): void {
    if (this.loginForm.invalid) return;

    const { cip, password } = this.loginForm.value;

    this.authService.login(cip, password).subscribe({
      next: () => {
        this.router.navigate(['/home']);
      },
      error: () => {
        this.errorMessage = 'CIP o contraseña incorrectos';
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
