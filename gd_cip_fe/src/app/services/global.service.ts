import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  public rootPath = "http://localhost:8080"
  public adminView = false
  public nombreUsuario = "Usuario"
  public partidoId = 0

  constructor() { }
}
