import { Component, OnInit, TemplateRef, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Auth0Service } from '../auth0.service';
import { Auth0Service } from '../auth0.service';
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
  weakPassword: boolean = true;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private s: UsuarioAdminService,
    private auth0Service: Auth0Service
    private auth0Service: Auth0Service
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
      const { repetirContraseña, ...userData } = this.userForm.value;
      const { repetirContraseña, ...userData } = this.userForm.value;

      if (this.isEditing && this.currentUserId !== undefined) {
        // Actualización de usuario
        this.auth0Service.updateUser(this.currentUserId.toString(), {
          email: userData.email,
          name: userData.nombre,
          given_name: userData.nombre,
          family_name: userData.apellidos,
          user_metadata: {
            dni: userData.dni,
            rol: userData.rol,
            fechaNacimiento: userData.fechaNacimiento
          }
        }).subscribe(
          (auth0Response: any) => {
            // Actualizar en base de datos
            this.s.updateUser(this.currentUserId!, userData).subscribe(
              (bdResponse: Usuario) => {
                console.log('✅ Usuario actualizado exitosamente en Auth0 y BD');
                // Actualizar lista local de usuarios
                const index = this.usuarios.findIndex(u => u.id === this.currentUserId);
                if (index !== -1) {
                  this.usuarios[index] = { ...this.usuarios[index], ...userData };
                  this.filteredUsuarios = this.usuarios;
                }
                this.dialog.closeAll();
              },
              (bdError: any) => {
                console.error('❌ Error al actualizar usuario en BD:', bdError);
              }
            );
          },
          (auth0Error: any) => {
            console.error('❌ Error al actualizar usuario en Auth0:', auth0Error);
          }
        );
      } else {
        // Creación de nuevo usuario
        this.auth0Service.createUser({
          email: userData.email,
          password: userData.contraseña,
          name: userData.nombre,
          given_name: userData.nombre,
          family_name: userData.apellidos,
          user_metadata: {
            dni: userData.dni,
            rol: userData.rol,
            fechaNacimiento: userData.fechaNacimiento
          }
        }).subscribe(
          (auth0Response: any) => {
            console.log('✅ Usuario creado exitosamente en Auth0');

            const userDataForBD = {
              ...userData,
              auth0Id: auth0Response.user_id || auth0Response.id
            };

            this.s.insertAdmin(userDataForBD).subscribe(
              (bdResponse: any) => {
                console.log('✅ Usuario creado exitosamente en BD');

                const newUser: Usuario = {
                  ...userDataForBD,
                  id: bdResponse?.id || (this.usuarios.length + 1)
                };

                this.usuarios.push(newUser);
                this.filteredUsuarios = this.usuarios;
                this.dialog.closeAll();
              },
              (bdError: any) => {
                console.error('❌ Error al crear usuario en BD:', bdError);
              }
            );
          },
          (auth0Error: any) => {
            console.error('❌ Error al crear usuario en Auth0:', auth0Error);
          }
        );
      }
    } else {
      console.warn('⚠️ Formulario inválido. Verifica los campos.');
    }
  }

  deleteUser(): void {
    if (this.isEditing && this.currentUserId !== undefined) {
      // Primero eliminar de Auth0
      this.auth0Service.deleteUser(this.currentUserId.toString()).subscribe(
        (auth0Response: any) => {
          // Luego eliminar de la base de datos
          this.s.deleteUser(this.currentUserId!).subscribe(
            (bdResponse: any) => {
              console.log('✅ Usuario eliminado exitosamente de Auth0 y BD');
              // Eliminar de la lista local
              this.usuarios = this.usuarios.filter(u => u.id !== this.currentUserId);
              this.filteredUsuarios = this.usuarios;
              this.dialog.closeAll();
            },
            (bdError: any) => {
              console.error('❌ Error al eliminar usuario de BD:', bdError);
            }
          );
        },
        (auth0Error: any) => {
          console.error('❌ Error al eliminar usuario de Auth0:', auth0Error);
        }
      );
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
      return { shortPassword: true };
    }

    if (!hasUpperCase || !hasNumber || !hasSpecialChar) {
      return { weakPassword: true };
    }

    return null;
  }
}
