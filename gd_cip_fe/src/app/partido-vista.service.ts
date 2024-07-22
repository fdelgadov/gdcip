import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GlobalService } from './services/global.service';

@Injectable({
  providedIn: 'root'
})
export class PartidoVistaService {
  private apiUrl = this.gs.rootPath; // Cambia esto por la URL real de tu API

  constructor(private http: HttpClient, private gs:GlobalService) { }

  getPartidos(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/partido?id=${id}`);
  }

}
