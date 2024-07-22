import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PartidosService {
  private apiUrl = 'http://localhost:8080/partido/detalle?partidoId=1&equipoId=1'; // Cambia esta URL según sea necesario

  constructor(private http: HttpClient) { }

  getPartidos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }
}
