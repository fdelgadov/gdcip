import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GlobalService } from './global.service';

@Injectable({
  providedIn: 'root'
})
export class PartidosService {
  private apiUrl = `${this.gs.rootPath}`; // Cambia esta URL según sea necesario

  constructor(
    private http: HttpClient,
    private gs: GlobalService,
  ) { }

  getPartidos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/partido?faseId=1`);
  }

  getPartido(faseId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/partido?faseId=${faseId}`);
  }

  addPartido(partido: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/partido?faseId=1`, partido);
  }

  getPartidoEquipo(partidoId: number, equipoId: number): Observable<any> {
    const url = `${this.apiUrl}/partido/detalle?partidoId=${partidoId}&equipoId=${equipoId}`;
    return this.http.get(url);
  }

  updatePartido(id: number, partido: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/partido/detalle?partidoId=${id}`, partido);
  }

  savePartido(id: number, partido: any) {
    return this.http.post(`${this.apiUrl}/partido`, partido)
  }

  savePartidoDet(partidoDetalle: any){
    return this.http.post(`${this.apiUrl}/partido/detalle`, partidoDetalle)
  }
}
