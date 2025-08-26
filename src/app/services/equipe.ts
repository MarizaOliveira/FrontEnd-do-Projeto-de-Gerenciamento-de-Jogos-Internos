import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interface que corresponde ao EquipeForm.java
export interface EquipeForm {
  nome: string;
  idEsporte: number;
  idCurso: number;
  idEvento: number;
  idAtletaTecnico: number;
  idAtletas: number[];
}

export interface Equipe {
  idEquipe: number;
  nome: string;
  nomeEsporte: string;
  nomeCurso: string;
  nomeCampus: string;
  idEvento: number;    
  idEsporte: number;   
  tecnico: {
    id: number;
    apelido: string;
  };
  atletas: {
    id: number;
    apelido: string;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class EquipeService {
  private apiUrl = 'http://localhost:8080/equipes';
  private http = inject(HttpClient);

  criarEquipe(formData: EquipeForm): Observable<any> {
    return this.http.post(this.apiUrl, formData);
  }

   updateEquipe(id: number, formData: Partial<EquipeForm>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, formData);
  }

  deleteEquipe(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getEquipes(): Observable<Equipe[]> {
    return this.http.get<Equipe[]>(this.apiUrl);
  }

   
}