import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService, User } from '../../services/auth';
import { Jogo, JogoService, ResultadoForm } from '../../services/jogo';
import { Evento, EventoService } from '../../services/evento';
import { Esporte, EsporteService } from '../../services/esporte';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-referee-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, DatePipe],
  templateUrl: './referee-dashboard.html',
  styleUrls: ['./referee-dashboard.scss']
})
export class RefereeDashboardComponent implements OnInit {
  // Injeção de dependências
  authService = inject(AuthService);
  router = inject(Router);
  jogoService = inject(JogoService);
  eventoService = inject(EventoService);
  esporteService = inject(EsporteService);

  // Propriedades do componente
  currentUser: User | null = null;
  todosOsJogos: Jogo[] = [];
  jogosFiltrados: Jogo[] = [];
  eventos: Evento[] = [];
  esportes: Esporte[] = [];
  isLoading = true;

  // Formulário para os filtros
  filtersForm = new FormGroup({
    eventoId: new FormControl<number | null>(null),
    esporteId: new FormControl<number | null>(null),
  });

  // Controlo do Modal
  showModal = false;
  selectedJogo: Jogo | null = null;
  showPenaltyFields = false;
  resultForm = new FormGroup({
    wo: new FormControl(false),
    idEquipeVencedoraWo: new FormControl<number | null>(null),
    placarEquipeA: new FormControl<number | null>(null),
    placarEquipeB: new FormControl<number | null>(null),
    penaltiPlacarA: new FormControl<number | null>(null),
    penaltiPlacarB: new FormControl<number | null>(null),
  });

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser || this.currentUser.tipoUsuario !== 'ARBITRO') {
      this.router.navigate(['/login']);
    } else {
      this.carregarDadosIniciais();
      this.setupResultFormListeners(); // Ativa a lógica do modal de resultado
    }
  }

  carregarDadosIniciais(): void {
    this.isLoading = true;
    forkJoin({
      jogos: this.jogoService.getJogos(),
      eventos: this.eventoService.getEventos(),
      esportes: this.esporteService.getEsportes(),
    }).subscribe({
      next: ({ jogos, eventos, esportes }) => {
        this.todosOsJogos = jogos;
        this.jogosFiltrados = jogos;
        this.eventos = eventos;
        this.esportes = esportes;
        this.isLoading = false;
        this.setupFilterListeners(); // Ativa a lógica dos filtros da página
      },
      error: (err) => {
        console.error("Erro ao carregar dados iniciais:", err);
        this.isLoading = false;
      }
    });
  }

  setupFilterListeners(): void {
    this.filtersForm.valueChanges.subscribe(filters => {
      this.jogosFiltrados = this.todosOsJogos.filter(jogo => {
        const eventoMatch = !filters.eventoId || jogo.idEvento === filters.eventoId;
        const esporteMatch = !filters.esporteId || jogo.idEsporte === filters.esporteId;
        return eventoMatch && esporteMatch;
      });
    });
  }

  setupResultFormListeners(): void {
    this.resultForm.valueChanges.subscribe(value => {
      const isMataMata = this.selectedJogo?.fase !== 'FASE_DE_GRUPOS';
      const isEmpate = value.placarEquipeA === value.placarEquipeB && value.placarEquipeA !== null;
      const isWo = value.wo;
      this.showPenaltyFields = isMataMata && isEmpate && !isWo;
      const penaltiA = this.resultForm.get('penaltiPlacarA');
      const penaltiB = this.resultForm.get('penaltiPlacarB');
      if (this.showPenaltyFields) {
        penaltiA?.setValidators([Validators.required, Validators.min(0)]);
        penaltiB?.setValidators([Validators.required, Validators.min(0)]);
      } else {
        penaltiA?.clearValidators();
        penaltiB?.clearValidators();
      }
      penaltiA?.updateValueAndValidity({ emitEvent: false });
      penaltiB?.updateValueAndValidity({ emitEvent: false });
    });
  }

  openResultModal(jogo: Jogo): void {
    this.selectedJogo = jogo;
    this.resultForm.reset({ wo: false });
    this.showPenaltyFields = false;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedJogo = null;
  }

  onSubmitResult(): void {
    if (!this.resultForm.valid || !this.selectedJogo || !this.currentUser) return;
    const formValue = this.resultForm.getRawValue();
    const payload: ResultadoForm = {};
    if (formValue.wo) {
      if (!formValue.idEquipeVencedoraWo) {
        alert('Por favor, selecione a equipa vencedora por W.O.');
        return;
      }
      payload.wo = true;
      payload.idEquipeVencedoraWo = formValue.idEquipeVencedoraWo;
    } else {
      payload.wo = false;
      payload.placarEquipeA = formValue.placarEquipeA;
      payload.placarEquipeB = formValue.placarEquipeB;
      if (this.showPenaltyFields) {
        if (formValue.penaltiPlacarA === formValue.penaltiPlacarB) {
          alert('O resultado dos penáltis não pode ser um empate.');
          return;
        }
        payload.penaltiPlacarA = formValue.penaltiPlacarA;
        payload.penaltiPlacarB = formValue.penaltiPlacarB;
      }
    }
    this.jogoService.registrarResultado(this.selectedJogo.idJogo, this.currentUser.id, payload).subscribe({
      next: (res) => {
        alert(res.mensagem || 'Resultado registado com sucesso!');
        this.closeModal();
        this.carregarDadosIniciais(); // Recarrega todos os dados
      },
      error: (err) => {
        alert(err.error.message || 'Erro ao registar resultado.');
      }
    });
  }

  desfazerWo(jogoId: number): void {
    if (!this.currentUser) return;
    if (confirm('Tem a certeza que deseja desfazer o W.O. para este jogo?')) {
      this.jogoService.desfazerWo(jogoId, this.currentUser.id).subscribe({
        next: () => {
          alert('W.O. desfeito com sucesso.');
          this.carregarDadosIniciais(); // Recarrega todos os dados
        },
        error: (err) => {
          alert(err.error.message || 'Erro ao desfazer W.O.');
        }
      });
    }
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
