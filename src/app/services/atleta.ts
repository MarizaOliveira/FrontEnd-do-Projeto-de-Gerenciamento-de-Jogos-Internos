
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interface para um UserDTO (simplificado)
export interface UserDTO {
  id: number;
  nomeCompleto: string;
  apelido: string;
}

// Interface para uma Equipa
export interface Equipe {
  idEquipe: number;
  nome: string;
  nomeEsporte: string;
  nomeCurso: string;
  nomeCampus: string;
  tecnico?: UserDTO;
  atletas: UserDTO[];
}

// ATUALIZADO: A interface agora inclui todos os campos necessários
export interface AtletaCompleto {
  idAtleta: number;
  matricula: string;
  email: string;
  nomeCompleto: string;
  apelido: string;
  telefone: string;
  tecnicoHabilitado: boolean;
  nomeCurso: string;
  idCurso: number;
  nivelCurso: string;
  nomeCampus: string; 
}

export interface AtletaUpdateForm {
  nomeCompleto: string;
  apelido: string;
  telefone: string;
}

@Injectable({
  providedIn: 'root'
})
export class AtletaService {
  private apiUrl = 'http://localhost:8080/atletas';
  private cursoApiUrl = 'http://localhost:8080/cursos';
  private http = inject(HttpClient);

  getAtletaById(id: number): Observable<AtletaCompleto> {
    return this.http.get<AtletaCompleto>(`${this.apiUrl}/${id}`);
  }

  getAtletasPorCurso(idCurso: number): Observable<AtletaCompleto[]> {
    return this.http.get<AtletaCompleto[]>(`${this.cursoApiUrl}/${idCurso}/atletas`);
  }

  updateAtleta(id: number, formData: AtletaUpdateForm): Observable<AtletaCompleto> {
    return this.http.put<AtletaCompleto>(`${this.apiUrl}/${id}`, formData);
  }

  deleteAtleta(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}