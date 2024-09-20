import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  //public rootPath = "https://springboot-2-0.onrender.com"
  public rootPath = "http://localhost:8080"
  public adminView = false
  public nombreUsuario = "Usuario"
  public partidoId = 0

  constructor() { }
}
