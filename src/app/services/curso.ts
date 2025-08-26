import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// CORRIGIDO: Padronizamos o nome da interface para 'Curso'
export interface Curso {
  idCurso: number;
  nome: string;
  nivel: string;
  nomeCampus: string;
  nomeCoordenador: string;
}

export interface CursoForm {
  nome: string;
  nivel: string;
  idCampus: number;
  idCoordenador: number;
}

@Injectable({
    providedIn: 'root'
})
export class CursoService {
    private apiUrl = 'http://localhost:8080/cursos';
    private http = inject(HttpClient);

 

    constructor() { }


  /**
   * Busca a lista completa de todos os cursos.
   */

  
  getCursos(): Observable<Curso[]> {
    return this.http.get<Curso[]>(this.apiUrl);
  }

  /**
   * Cria um novo curso.
   */
  createCurso(formData: CursoForm): Observable<Curso> {
    return this.http.post<Curso>(this.apiUrl, formData);
  }

  /**
   * Atualiza um curso existente.
   */
  updateCurso(id: number, formData: CursoForm): Observable<Curso> {
    return this.http.put<Curso>(`${this.apiUrl}/${id}`, formData);
  }

  /**
   * Apaga um curso.
   */
  deleteCurso(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

    // método agora retorna um Observable<Curso[]>
    listarCursosPorCampus(idCampus: number): Observable<Curso[]> {
        return this.http.get<Curso[]>(`${this.apiUrl}/campus/${idCampus}`);
    }

    
}


