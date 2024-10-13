import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from './global.service';

export interface VoleyMatchDTO {
  id: number;
  fecha: string;
  puntaje11: number;
  puntaje12: number;
  puntaje21: number;
  puntaje22: number;
  puntaje31: number;
  puntaje32: number;
  puntaje41: number;
  puntaje42: number;
  puntaje51: number;
  puntaje52: number;
  campeonatoId: number;
  estado: string;
  equipo1Id: number;
  equipo2Id: number;
}

@Injectable({
  providedIn: 'root'
})
export class PartidosVolleyService {
  private apiUrl = `${this.gs.rootPath}`;
  private endpoint = "" // Endpoint de partidos de voley

  constructor(
    private http: HttpClient,
    private gs: GlobalService,
  ) { }
}
