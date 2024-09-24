import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { PartidoDTO } from './partidos.service';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  //public rootPath = "https://springboot-2-0.onrender.com"
  public rootPath = "http://localhost:8080"
  public adminView = false
  public nombreUsuario = "Usuario"
  public partidoId = 0
  public partidoFutbolDTO: any

  private jugadoresSubject = new BehaviorSubject<any>([]);
  jugadores$ = this.jugadoresSubject.asObservable();

  private updatePartidoSubject = new Subject<void>()
  updatePartido$ = this.updatePartidoSubject.asObservable()

  public partidoFutbolEstado = {
    REALIZADO: "REALIZADO",
    NO_REALIZADO: "NO REALIZADO",
    EN_VIVO: "EN VIVO"
  }

  constructor() { }

  updateJugadores(newValue: any) {
    this.jugadoresSubject.next(newValue);
  }

  getJugadores() {
    this.jugadoresSubject.getValue()
  }

  emitUpdatePartidos() {
    this.updatePartidoSubject.next()
  }
}
