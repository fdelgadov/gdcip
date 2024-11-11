import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'
import { GlobalService } from './global.service';

export interface UsuarioCIP{
  id: number,
  CIP: string,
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
  private usuarioEp = `${this.gs.rootPath}/usuario`
  private usuarioCipEp = `${this.gs.rootPath}/usuarioCIP`

  constructor(
    private gs: GlobalService,
    private http: HttpClient,
  ) { }

  findByCip(cip: any){
    return this.http.get<UsuarioCIP>(`${this.usuarioCipEp}/cip/${cip}`)
  }

  findById(id: number){
    return this.http.get<UsuarioCIP>(`${this.usuarioCipEp}/${id}`)
  }

  save(o: UsuarioCIP){
    return this.http.post<UsuarioCIP>(`${this.usuarioCipEp}`, o)
  }

  findAll(){
    return this.http.get<UsuarioCIP[]>(`${this.usuarioCipEp}`)
  }

  deleteById(id: number){
    this.http.delete<UsuarioCIP>(`${this.usuarioCipEp}`)
  }

  getAll(){
    return this.http.get<Usuario[]>(`${this.usuarioEp}`)
  }
}
