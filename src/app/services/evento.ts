import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Evento {
  idEvento: number;
  nome: string;
  nivelCompeticao: string;
}


// Interface para o formulário de criação/edição
export interface EventoForm {
  nome: string;
  nivelCompeticao: string;
}


@Injectable({
  providedIn: 'root'
})
export class EventoService {
  private apiUrl = 'http://localhost:8080/eventos';
  private http = inject(HttpClient);

  getEventos(): Observable<Evento[]> {
    return this.http.get<Evento[]>(this.apiUrl);
  }

  // ===================================================
  // MÉTODOS CRUD COMPLETOS
  // ===================================================
  createEvento(formData: EventoForm): Observable<Evento> {
    return this.http.post<Evento>(this.apiUrl, formData);
  }

  updateEvento(id: number, formData: EventoForm): Observable<Evento> {
    return this.http.put<Evento>(`${this.apiUrl}/${id}`, formData);
  }

  deleteEvento(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}