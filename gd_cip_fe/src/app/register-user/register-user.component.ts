import { Component, OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-register-user',
  templateUrl: './register-user.component.html',
  styleUrls: ['./register-user.component.css']
})
export class RegisterUserComponent implements OnInit {
  registerForm!: FormGroup;

  constructor(private fb: FormBuilder, private router: Router) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      cellphone: [''],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required]
    }, { validators: this.matchPasswords });
  }

  get matchPasswords() {
    return (group: FormGroup) => {
      const passwordField = group.get('password');
      const confirmPasswordField = group.get('confirmPassword');
  
      // Verifica que ambos campos existan antes de compararlos
      if (passwordField && confirmPasswordField) {
        const password = passwordField.value;
        const confirmPassword = confirmPasswordField.value;
        return password === confirmPassword ? null : { notSame: true };
      } else {
        // Retorna un error si alguno de los campos no existe
        return { invalidFields: true };
      }
    };
  }

  onRegister(): void {
    
    if (this.registerForm.valid) {
      // Lógica de registro aquí
      console.log('Formulario de registro válido', this.registerForm.value);
  
      // Redirige al usuario a la página de inicio de sesión de administrador
      this.router.navigate(['/admin-login']);
    } else {
      console.log('Formulario de registro inválido');
    }
  }
}