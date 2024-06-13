import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-login-cip',
  templateUrl: './login-cip.component.html',
  styleUrls: ['./login-cip.component.css']
})
export class LoginCipComponent {
  loginForm = new FormGroup({
    cip: new FormControl('', [Validators.required]),
  });

  onSubmit() {
    if (this.loginForm.valid) {
      console.log(this.loginForm.value);
    }
  }
}
