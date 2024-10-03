import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'
import { GlobalService } from './global.service';

export interface UsuarioCIP{
  CIP?: string,
  nombre: string
}

export interface Usuario {
  id?: number;
  email: string;
  contraseña: string;
  nombre: string;
  apellidos: string;
  fechaNacimiento: string;
  dni: string;
  rol: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private urlApi = `${this.gs.rootPath}`
  private usuarioEp = `usuario`
  private usuarioCipEp = `usuarioCIP`

  constructor(
    private gs: GlobalService,
    private http: HttpClient,
  ) { }

  loginCip(cip: any){
    return this.http.get<UsuarioCIP>(`${this.urlApi}/${this.usuarioCipEp}/${cip}`)
  }

  getAll(){
    return this.http.get<Usuario[]>(`${this.urlApi}/${this.usuarioEp}`)
  }

  save(usuario: Usuario){
    return this.http.post<Usuario>(`${this.urlApi}/${this.usuarioEp}`, usuario)
  }
}
