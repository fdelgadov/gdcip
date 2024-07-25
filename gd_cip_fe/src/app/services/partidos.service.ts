import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GlobalService } from './global.service';

@Injectable({
  providedIn: 'root'
})
export class PartidosService {
  private apiUrl = `${this.gs.rootPath}/partido?faseId=1`; // Cambia esta URL según sea necesario
  private urlApi = `${this.gs.rootPath}/partido`; //vista-partido usa esta
  constructor(
    private http: HttpClient,
    private gs: GlobalService,
  ) { }

  getPartidos(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  getPartido(faseId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.urlApi}?faseId=${faseId}`);
  }
  
  addPartido(partido: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/add`, partido);
  }
}
