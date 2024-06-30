import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private urlApi = "http://localhost:8080/usuario"
  constructor(
    private http: HttpClient,
  ) { }

  loginCip(cip: any){
    return this.http.post(`${this.urlApi}/login`, cip)
  }

}
