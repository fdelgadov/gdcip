import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { PartidoDTO } from './partidos.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  public rootPath = "http://localhost:8080"
  public adminView = false
  public nombreUsuario = "Usuario"
  public partidoId = 0
  public partidoFutbolDTO: any

  private jugadoreSubject = new BehaviorSubject<any>([]);
  jugadores$ = this.jugadoreSubject.asObservable();

  public partidoFutbolEstado = {
    REALIZADO: "REALIZADO",
    NO_REALIZADO: "NO REALIZADO",
    EN_VIVO: "EN VIVO"
  }

  constructor() { }

  updateJugadores(newValue: any) {
      this.jugadoreSubject.next(newValue);
  }

  getJugadores() {
    this.jugadoreSubject.getValue()
  }
}
