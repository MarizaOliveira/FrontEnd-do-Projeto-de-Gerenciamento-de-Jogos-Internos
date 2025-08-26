import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interface que espelha o seu JogoDTO.java
export interface Jogo {
  idJogo: number;
  dataHora: string;
  status: string;
  fase: string;
  nomeEquipeA: string;
  nomeEquipeB: string;
  idEquipeA: number;
  idEquipeB: number;
  placarEquipeA: number | null;
  placarEquipeB: number | null;
  penaltiPlacarA: number | null;
  penaltiPlacarB: number | null;
  idEvento: number;
  nomeEvento: string;
  idEsporte: number;
  nomeEsporte: string;
   idGrupo: number | null;
  nomeGrupo: string | null;
  nomeArbitro: string | null;
}

// Interface que espelha o seu ResultadoForm.java
export interface ResultadoForm {
  placarEquipeA?: number | null;
  placarEquipeB?: number | null;
  wo?: boolean;
  idEquipeVencedoraWo?: number | null;
  penaltiPlacarA?: number | null;
  penaltiPlacarB?: number | null;
}

@Injectable({
  providedIn: 'root'
})
export class JogoService {
  private apiUrl = 'http://localhost:8080/jogos';
  private http = inject(HttpClient);

  getJogos(): Observable<Jogo[]> {
    return this.http.get<Jogo[]>(this.apiUrl);
  }

  registrarResultado(jogoId: number, idArbitro: number, form: ResultadoForm): Observable<any> {
    return this.http.put(`${this.apiUrl}/${jogoId}/resultado/arbitro/${idArbitro}`, form);
  }

  desfazerWo(jogoId: number, idArbitro: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${jogoId}/desfazer-wo/arbitro/${idArbitro}`, {});
  }
}
