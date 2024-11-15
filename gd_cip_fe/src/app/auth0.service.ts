// src/app/services/auth0.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

export interface Auth0User {
  email: string;
  password: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  user_metadata?: {
    dni?: string;
    rol?: string;
    fechaNacimiento?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class Auth0Service {
  private readonly config = {
    domain: 'dev-4d75j5maowbmqvpz.us.auth0.com',
    clientId: 'LKPzsqZTbHT6HNm6PgIVd5BIu8wo8hrU',
    clientSecret: 'PtSspZQXkibXY__Ml16hyRqPF69rng0OkqqCiyQlGuFRSyUzKph5ZY-Yfum7DIsF',
  };

  private readonly managementApiUrl = `https://${this.config.domain}/api/v2`;
  private readonly tokenUrl = `https://${this.config.domain}/oauth/token`;

  constructor(private http: HttpClient) {}

  private getAccessToken(): Observable<string> {
    const body = {
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      audience: `${this.managementApiUrl}/`,
      grant_type: 'client_credentials'
    };

    return this.http.post<any>(this.tokenUrl, body).pipe(
      map(response => response.access_token),
      catchError(error => {
        console.error('Error obteniendo el token:', error);
        return throwError(() => new Error('Error al obtener el token de acceso'));
      })
    );
  }

  private getHeaders(token: string): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Crear usuario
  createUser(userData: Auth0User): Observable<any> {
    return this.getAccessToken().pipe(
      switchMap(token => {
        const headers = this.getHeaders(token);
        const body = {
          ...userData,
          connection: 'Username-Password-Authentication',
          verify_email: false // Cambia a true si quieres verificación por email
        };

        return this.http.post(
          `${this.managementApiUrl}/users`,
          body,
          { headers }
        );
      }),
      catchError(error => {
        console.error('Error creando usuario:', error);
        return throwError(() => new Error('Error al crear el usuario'));
      })
    );
  }

  // Obtener todos los usuarios
  getUsers(): Observable<any[]> {
    return this.getAccessToken().pipe(
      switchMap(token => {
        const headers = this.getHeaders(token);
        return this.http.get<any[]>(
          `${this.managementApiUrl}/users`,
          { headers }
        );
      }),
      catchError(error => {
        console.error('Error obteniendo usuarios:', error);
        return throwError(() => new Error('Error al obtener usuarios'));
      })
    );
  }

  // Actualizar usuario
  updateUser(userId: string, userData: Partial<Auth0User>): Observable<any> {
    return this.getAccessToken().pipe(
      switchMap(token => {
        const headers = this.getHeaders(token);
        // Eliminamos el password si existe, ya que no se puede actualizar por esta vía
        const { password, ...updateData } = userData;

        return this.http.patch(
          `${this.managementApiUrl}/users/${userId}`,
          updateData,
          { headers }
        );
      }),
      catchError(error => {
        console.error('Error actualizando usuario:', error);
        return throwError(() => new Error('Error al actualizar el usuario'));
      })
    );
  }

  // Eliminar usuario
  deleteUser(userId: string): Observable<void> {
    return this.getAccessToken().pipe(
      switchMap(token => {
        const headers = this.getHeaders(token);
        return this.http.delete<void>(
          `${this.managementApiUrl}/users/${userId}`,
          { headers }
        );
      }),
      catchError(error => {
        console.error('Error eliminando usuario:', error);
        return throwError(() => new Error('Error al eliminar el usuario'));
      })
    );
  }
}
