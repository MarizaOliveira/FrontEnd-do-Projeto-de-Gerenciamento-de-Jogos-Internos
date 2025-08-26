import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { TorneioService, TimeClassificacao, Grupo } from '../../services/torneio';
import { Evento, EventoService } from '../../services/evento';
import { Esporte, EsporteService } from '../../services/esporte';
import { Jogo, JogoService } from '../../services/jogo';
import { Equipe, EquipeService } from '../../services/equipe';
import { forkJoin, of } from 'rxjs';
import { switchMap, map } from 'rxjs/operators';
import { FilterByPhasePipe } from '../../pipes/filter-by-phase-pipe';

export interface GrupoComClassificacao {
  idGrupo: number;
  nome: string;
  classificacao: TimeClassificacao[];
}

@Component({
  selector: 'app-public-view',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FilterByPhasePipe, DatePipe],
  templateUrl: './public-view.html',
  styleUrls: ['./public-view.scss']
})
export class PublicViewComponent implements OnInit {
  torneioService = inject(TorneioService);
  eventoService = inject(EventoService);
  esporteService = inject(EsporteService);
  jogoService = inject(JogoService);
  equipeService = inject(EquipeService);

  todosOsGruposComClassificacao: GrupoComClassificacao[] = [];
  gruposFiltradosComClassificacao: GrupoComClassificacao[] = [];
  eventos: Evento[] = [];
  esportes: Esporte[] = [];
  todosOsJogos: Jogo[] = [];
  jogosFiltrados: Jogo[] = [];

  todasAsEquipes: Equipe[] = [];
  equipesFiltradas: Equipe[] = [];

   mostrarTabelaClassificacao = false;
   
  isLoading = true;

  filtersForm = new FormGroup({
    eventoId: new FormControl<number | null>(null),
    esporteId: new FormControl<number | null>(null),
  });

  ngOnInit(): void {
    this.carregarDadosIniciais();
  }

  carregarDadosIniciais(): void {
    this.isLoading = true;
    forkJoin({
      jogos: this.jogoService.getJogos(),
      eventos: this.eventoService.getEventos(),
      esportes: this.esporteService.getEsportes(),
      equipes: this.equipeService.getEquipes(),
    }).pipe(
      switchMap(({ jogos, eventos, esportes, equipes }) => {
        this.todosOsJogos = jogos;
        this.jogosFiltrados = jogos;
        this.eventos = eventos;
        this.esportes = esportes;

         this.todasAsEquipes = equipes;       // GUARDE A LISTA COMPLETA DE EQUIPES
        this.equipesFiltradas = [];

        // Extrai os grupos únicos da lista de jogos
        const gruposMap = new Map<number, { idGrupo: number, nome: string }>();
        jogos.forEach(jogo => {
          if (jogo.idGrupo && jogo.nomeGrupo) {
            gruposMap.set(jogo.idGrupo, { idGrupo: jogo.idGrupo, nome: jogo.nomeGrupo });
          }
        });
        const gruposUnicos = Array.from(gruposMap.values());

        if (gruposUnicos.length === 0) {
          return of([]);
        }

        // Para cada grupo, busca a sua tabela de classificação
        const classificacoesObservables = gruposUnicos.map(grupo =>
          this.torneioService.getTabelaClassificacao(grupo.idGrupo).pipe(
            map(classificacao => ({ ...grupo, classificacao }))
          )
        );
        return forkJoin(classificacoesObservables);
      })
    ).subscribe({
      next: (gruposComClassificacao) => {
        this.todosOsGruposComClassificacao = gruposComClassificacao;
        this.gruposFiltradosComClassificacao = gruposComClassificacao;
        this.isLoading = false;
        this.setupFilterListeners();
      },
      error: (err) => {
        console.error("Erro ao carregar dados da página pública:", err);
        this.isLoading = false;
      }
    });
  }

  setupFilterListeners(): void {
    this.filtersForm.valueChanges.subscribe(filters => {
      const { eventoId, esporteId } = filters;
      // Filtra os jogos
      this.jogosFiltrados = this.todosOsJogos.filter(jogo => {
        const eventoMatch = !eventoId || jogo.idEvento === eventoId;
        const esporteMatch = !esporteId || jogo.idEsporte === esporteId;
        return eventoMatch && esporteMatch;
      });

      this.equipesFiltradas = this.todasAsEquipes.filter(equipe => {
        const eventoMatch = !eventoId || equipe.idEvento === eventoId;
        const esporteMatch = !esporteId || equipe.idEsporte === esporteId;
        return eventoMatch && esporteMatch;
      });

      // Filtra os grupos de classificação
      // (Esta lógica precisa ser melhorada se um grupo puder pertencer a múltiplos eventos/esportes)
      this.gruposFiltradosComClassificacao = this.todosOsGruposComClassificacao; // Simplificado por agora
    });
  }
}