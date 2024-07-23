import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from './global.service';
import { Observable } from 'rxjs';

export interface Campeonato {
  idCamp: number;
  nombreCamp: string;
  tipoCampeonato: number;
}

@Injectable({
  providedIn: 'root'
})
export class ListaCampeonatosService {

  private campeonatoUrl = this.gs.rootPath + '/campeonato'; // Deberías obtener esta URL de tu servicio global o directamente en el constructor

  constructor(private http: HttpClient, private gs:GlobalService) {}

  getCampeonatos(): Observable<Campeonato[]> {
    return this.http.get<Campeonato[]>(this.campeonatoUrl);
  }
}
