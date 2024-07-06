import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GlobalService } from './global.service';

@Injectable({
  providedIn: 'root'
})
export class UsuarioAdminService {

  private urlApi = `${this.gs.rootPath}/usuario/login`

  constructor(
    private gs: GlobalService,
    private http: HttpClient,
  ) { }

  loginAdmin(v: any){
    return this.http.post(`${this.urlApi}`, v)
  }
}
