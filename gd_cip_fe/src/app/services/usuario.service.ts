import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'
import { GlobalService } from './global.service';

export interface UsuarioCIP{
  CIP?: string,
  nombre: string
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private urlApi = `${this.gs.rootPath}/usuarioCIP`
  constructor(
    private gs: GlobalService,
    private http: HttpClient,
  ) { }

  loginCip(cip: any){
    return this.http.get<UsuarioCIP>(`${this.urlApi}/${cip}`)
  }
}
