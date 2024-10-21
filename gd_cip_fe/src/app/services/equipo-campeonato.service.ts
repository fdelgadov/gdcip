import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GlobalService } from './global.service';

export interface EquipoCampeonato {
  id: number
  equipoId: number
  campeonatoId: number
}

@Injectable({
  providedIn: 'root'
})
export class EquipoCampeonatoService {
  private apiUrl = `${this.gs.rootPath}`
  private endpoint = "equipoCampeonato"

  constructor(
    private http: HttpClient,
    private gs: GlobalService,
  ) { }

  saveAll(o_: EquipoCampeonato[]): Observable<EquipoCampeonato[]>{
    return this.http.post<EquipoCampeonato[]>(`${this.apiUrl}/${this.endpoint}/all`, o_)
  }

  deleteAll(o_: EquipoCampeonato[]): Observable<EquipoCampeonato[]>{
    return this.http.delete<EquipoCampeonato[]>(`${this.apiUrl}/${this.endpoint}/all`, {
      body: o_
    })
  }

  findByCampeonatoId(id: number): Observable<EquipoCampeonato[]>{
    return this.http.get<EquipoCampeonato[]>(`${this.apiUrl}/${this.endpoint}/${id}`)
  }
}
