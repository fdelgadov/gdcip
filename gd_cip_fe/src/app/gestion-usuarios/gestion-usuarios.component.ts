import { HttpClient } from '@angular/common/http';
import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { UsuarioService } from '../services/usuario.service';
import { Usuario, UsuarioAdminService } from '../services/usuario-admin.service';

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

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private s: UsuarioAdminService,
  ) {
    this.userForm = this.fb.group({
      email: [''],
      contraseña: ['', Validators.required],
      repetirContraseña: ['', Validators.required],
      nombre: [''],
      apellidos: [''],
      fechaNacimiento: [''],
      dni: [''],
      rol: ['']
    }, { validators: this.passwordsMatchValidator });
  }

  ngOnInit(): void {
    this.loadUsuarios();
  }

  loadUsuarios(): void {
    /*
    this.usuarios = [
      { id: 1, email: 'admin@example.com', contraseña: 'admin123', nombre: 'Admin', apellidos: 'User', fechaNacimiento: '1990-01-01', dni: '12345678', rol: 'administrador' },
      { id: 2, email: 'delegado@example.com', contraseña: 'delegado123', nombre: 'Delegado', apellidos: 'Mesa', fechaNacimiento: '1985-05-15', dni: '87654321', rol: 'delegado de mesa' }
    ];
    */

    this.s.getAll().subscribe((data) => {
      this.usuarios = data
      this.filteredUsuarios = this.usuarios;
    })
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
            this.usuarios.push(newUser);
            this.filteredUsuarios = this.usuarios;
        }
        this.dialog.closeAll();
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
}
