import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

declare var FB: any;

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit {
  loginForm!: FormGroup;

  constructor(private fb: FormBuilder, private http: HttpClient) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
    // Inicializar el SDK de Facebook
    (window as any).fbAsyncInit = function() {
      FB.init({
        appId      : '1621008412083335', // Reemplaza con tu App ID
        cookie     : true,
        xfbml      : true,
        version    : 'v11.0'
      });
    };

    (function(d, s, id) {
      let js: HTMLScriptElement;
      const fjs = d.getElementsByTagName(s)[0] as HTMLScriptElement;
      if (d.getElementById(id)) { return; }
      js = d.createElement(s) as HTMLScriptElement; js.id = id;
      js.src = "https://connect.facebook.net/en_US/sdk.js";
      if (fjs && fjs.parentNode) {
        fjs.parentNode.insertBefore(js, fjs);
      }
    }(document, 'script', 'facebook-jssdk'));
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
    // Lógica de inicio de sesión con Google aquí
  }

  loginWithFacebook(): void {
    FB.login((response: any) => {
      if (response.authResponse) {
        console.log('Welcome! Fetching your information.... ');
        FB.api('/me', { fields: 'name,email,picture' }, (userInfo: any) => {
          console.log('Successful login for: ' + userInfo.name);
          // Envía la información al backend
          this.sendToBackend(response.authResponse.accessToken);
        });
      } else {
        console.log('User cancelled login or did not fully authorize.');
      }
    }, { scope: 'public_profile,email' });
  }

  sendToBackend(accessToken: string) {
    // Aquí puedes usar HttpClient para enviar el token al backend
    this.http.post('http://localhost:8080/api/auth/facebook', { accessToken })
      .subscribe(response => {
        console.log('Respuesta del servidor:', response);
      }, error => {
        console.error('Error al enviar el token al backend:', error);
      });
  }
}
