import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GlobalService } from './global.service';

export interface Usuario{
  usuId?: number,
  usuContraseña: string,
  usuEmail: string,
  usuNombre: string
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioAdminService {

  private urlApi = `${this.gs.rootPath}/usuario`

  constructor(
    private gs: GlobalService,
    private http: HttpClient,
  ) { }

  loginAdmin(v: any){
    return this.http.post<Usuario>(`${this.urlApi}/login`, v)
  }

  insertAdmin(v: any){
    return this.http.post(`${this.urlApi}`, v)
  }

  getByEmail(v: any){
    return this.http.post(`${this.urlApi}/getEmail`, v)
  }
}
