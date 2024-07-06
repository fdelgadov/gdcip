import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http'

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private urlApi = "http://localhost:8080/usuarioCIP"
  constructor(
    private http: HttpClient,
  ) { }

  loginCip(cip: any){
    return this.http.get(`${this.urlApi}/${cip}`)
  }
}
