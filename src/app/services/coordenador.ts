import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Coordenador {
  idCoordenador: number;
  nomeCompleto: string;
}

@Injectable({
  providedIn: 'root'
})
export class CoordenadorService {
  private apiUrl = 'http://localhost:8080/coordenadores';
  private http = inject(HttpClient);

   // Método para listar todos os coordenadores
  getCoordenadores(): Observable<Coordenador[]> {
    return this.http.get<Coordenador[]>(this.apiUrl);
  }

  habilitarTecnico(idCoordenador: number, idAtleta: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${idCoordenador}/habilitar-tecnico/${idAtleta}`, {});
  }

  desabilitarTecnico(idCoordenador: number, idAtleta: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${idCoordenador}/desabilitar-tecnico/${idAtleta}`, {});
  }
}