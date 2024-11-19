import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Auth0Service } from '../auth0.service'; // Importa el servicio Auth0Service
import { UsuarioAdminService } from '../services/usuario-admin.service';
import { Usuario } from '../services/usuario-admin.service';

@Component({
  selector: 'app-gestion-usuarios',
  templateUrl: './gestion-usuarios.component.html',
  styleUrls: ['./gestion-usuarios.component.css']
})
export class GestionUsuariosComponent implements OnInit {
  @ViewChild('userDialog') userDialog!: TemplateRef<any>;

  @Input() esAdministrador: boolean = true;

  usuarios: Usuario[] = [];
  filteredUsuarios: Usuario[] = [];
  searchTerm: string = '';
  userForm: FormGroup;
  isEditing: boolean = false;
  currentUserId?: number;
  showPassword: boolean = false;
  showRepeatPassword: boolean = false;
  weakPassword: boolean =  true;


  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private s: UsuarioAdminService,
    private auth0Service: Auth0Service // Inyecta el servicio Auth0
  ) {
    this.userForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      contraseña: ['', [Validators.required, this.validatePasswordStrength]],
      repetirContraseña: ['', Validators.required],
      nombre: ['', Validators.required],
      apellidos: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      dni: ['', Validators.required],
      rol: ['', Validators.required]
    }, { validators: this.passwordsMatchValidator });
  }

  ngOnInit(): void {
    this.loadUsuarios();
  }

  loadUsuarios(): void {
    this.s.getAll().subscribe((data) => {
      this.usuarios = data;
      this.filteredUsuarios = this.usuarios;
    });
  }

  openAddUserDialog(): void {
    this.isEditing = false;
    this.userForm.reset();
    this.dialog.open(this.userDialog);
  }

  openEditUserDialog(usuario: Usuario): void {
    this.isEditing = true;
    this.currentUserId = usuario.id;
    this.userForm.patchValue({ ...usuario, repetirContraseña: usuario.contraseña });
    this.dialog.open(this.userDialog);
  }

  saveUser(): void {
    if (this.userForm.valid) {
      const { repetirContraseña, ...userData } = this.userForm.value; // Excluir 'repetirContraseña'

      if (this.isEditing && this.currentUserId !== undefined) {
        const updatedUser: Usuario = { id: this.currentUserId, ...userData };
        const index = this.usuarios.findIndex(u => u.id === this.currentUserId);
        this.usuarios[index] = updatedUser;
        this.filteredUsuarios = this.usuarios;
      } else {
        const newUser: Usuario = { ...userData };
        newUser.id = this.usuarios.length + 1;

        // Llamamos al servicio Auth0Service para crear el usuario en Auth0
        this.auth0Service.createUser({
          email: newUser.email,
          password: newUser.contraseña,
          name: newUser.nombre,
          given_name: newUser.nombre,
          family_name: newUser.apellidos,
          user_metadata: {
            dni: newUser.dni,
            rol: newUser.rol,
            fechaNacimiento: newUser.fechaNacimiento
          }
        }).subscribe(
          (response) => {
            console.log('Usuario creado en Auth0:', response);
            // Si se crea el usuario correctamente, lo añadimos a la lista local
            this.usuarios.push(newUser);
            this.filteredUsuarios = this.usuarios;
            this.dialog.closeAll();
          },
          (error) => {
            console.error('Error al crear el usuario en Auth0:', error);
          }
        );
      }
    }
  }

  deleteUser(): void {
    if (this.isEditing && this.currentUserId !== undefined) {
      this.usuarios = this.usuarios.filter(u => u.id !== this.currentUserId);
      this.filteredUsuarios = this.usuarios;
      this.dialog.closeAll();
    }
  }

  filterUsuarios(): void {
    this.filteredUsuarios = this.usuarios.filter(usuario =>
      usuario.nombre.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  closeDialog(): void {
    this.dialog.closeAll();
  }

  private passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('contraseña')?.value;
    const confirmPassword = control.get('repetirContraseña')?.value;
    return password === confirmPassword ? null : { passwordsMismatch: true };
  }

  private validatePasswordStrength(control: AbstractControl): ValidationErrors | null {
    const password = control.value;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const minLength = password?.length >= 8;

    if (!minLength) {
      return { shortPassword: true }; // Error para contraseña demasiado corta
    }

    if (!hasUpperCase || !hasNumber || !hasSpecialChar) {
      return { weakPassword: true }; // Error para contraseña débil
    }

    return null; // La contraseña es válida
  }

}
