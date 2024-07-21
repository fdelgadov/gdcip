import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalService } from './global.service';
import { Observable } from 'rxjs';

interface Player {
  id?: number;
  name: string;
  shortName: string;
  position: string;
  number: string;
  document: string;
  birthDate: Date;
  phone: string;
}

@Injectable({
  providedIn: 'root'
})
export class PlayerService {
  private urlApi = `${this.gs.rootPath}/players`;

  constructor(
    private gs: GlobalService,
    private http: HttpClient
  ) { }

  getPlayers(): Observable<Player[]> {
    return this.http.get<Player[]>(this.urlApi);
  }

  addPlayer(player: Player): Observable<Player> {
    return this.http.post<Player>(this.urlApi, player);
  }

  updatePlayer(player: Player): Observable<Player> {
    return this.http.put<Player>(`${this.urlApi}/${player.id}`, player);
  }

  deletePlayer(playerId: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${playerId}`);
  }
}
