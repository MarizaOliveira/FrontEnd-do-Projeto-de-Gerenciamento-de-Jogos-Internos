import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TimeClassificacao {
  equipeNome: string;
  pontos: number;
  jogosJogados: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  golsPro: number;
  golsContra: number;
  saldoDeGols: number;
}

export interface Grupo {
  idGrupo: number;
  nome: string;
}

@Injectable({
  providedIn: 'root'
})
export class TorneioService {
  private apiUrl = 'http://localhost:8080/torneios';
  private http = inject(HttpClient);

  getTabelaClassificacao(idGrupo: number): Observable<TimeClassificacao[]> {
    return this.http.get<TimeClassificacao[]>(`${this.apiUrl}/grupos/${idGrupo}/classificacao`);
  }

  getGrupos(eventoId: number, esporteId: number): Observable<Grupo[]> {
    return this.http.get<Grupo[]>(`${this.apiUrl}/${eventoId}/esportes/${esporteId}/grupos`);
  }

  // ===================================================
  // MÉTODOS PARA GERIR O TORNEIO
  // ===================================================
  gerarGruposEJogos(eventoId: number, esporteId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${eventoId}/esportes/${esporteId}/gerar-grupos`, {});
  }

  gerarQuartas(eventoId: number, esporteId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${eventoId}/esportes/${esporteId}/gerar-quartas`, {});
  }

  gerarSemifinal(eventoId: number, esporteId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${eventoId}/esportes/${esporteId}/gerar-semifinal`, {});
  }

  gerarFinal(eventoId: number, esporteId: number): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${eventoId}/esportes/${esporteId}/gerar-final`, {});
  }
}