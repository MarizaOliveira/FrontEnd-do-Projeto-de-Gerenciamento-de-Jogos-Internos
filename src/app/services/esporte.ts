import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Esporte {
  idEsporte: number;
  nome: string;
  minAtletas: number;
  maxAtletas: number;
}

// Interface para o formulário de criação/edição
export interface EsporteForm {
  nome: string;
  minAtletas: number;
  maxAtletas: number;
}

@Injectable({
  providedIn: 'root'
})
export class EsporteService {
  private apiUrl = 'http://localhost:8080/esportes';
  private http = inject(HttpClient);

  getEsportes(): Observable<Esporte[]> {
    return this.http.get<Esporte[]>(this.apiUrl);
  }

   createEsporte(formData: EsporteForm): Observable<Esporte> {
    return this.http.post<Esporte>(this.apiUrl, formData);
  }

  updateEsporte(id: number, formData: EsporteForm): Observable<Esporte> {
    return this.http.put<Esporte>(`${this.apiUrl}/${id}`, formData);
  }

  deleteEsporte(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}