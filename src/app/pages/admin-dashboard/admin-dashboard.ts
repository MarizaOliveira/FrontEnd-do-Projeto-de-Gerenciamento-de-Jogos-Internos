import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Evento, EventoService, EventoForm } from '../../services/evento';
import { Esporte, EsporteService, EsporteForm } from '../../services/esporte';
import { TorneioService } from '../../services/torneio';
import { Campus, CampusService, CampusForm } from '../../services/campus';
import { Curso, CursoService, CursoForm } from '../../services/curso';
import { Coordenador, CoordenadorService } from '../../services/coordenador';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.scss']
})
export class AdminDashboardComponent implements OnInit {
  // Injeção de dependências
  authService = inject(AuthService);
  router = inject(Router);
  eventoService = inject(EventoService);
  esporteService = inject(EsporteService);
  torneioService = inject(TorneioService);
  campusService = inject(CampusService);
  cursoService = inject(CursoService);
  coordenadorService = inject(CoordenadorService);

  // Listas de dados
  eventos: Evento[] = [];
  esportes: Esporte[] = [];
  campi: Campus[] = [];
  cursos: Curso[] = [];
  coordenadores: Coordenador[] = [];
  activeMenu: string = 'torneio';

  // Formulário para a secção de Gestão de Torneio
  torneioForm = new FormGroup({
    eventoId: new FormControl<number | null>(null, [Validators.required]),
    esporteId: new FormControl<number | null>(null, [Validators.required]),
  });

  // Propriedades para os modais
  showCampusModal = false;
  editingCampus: Campus | null = null;
  campusForm = new FormGroup({ nome: new FormControl('', [Validators.required]) });

  showCursoModal = false;
  editingCurso: Curso | null = null;
  cursoForm = new FormGroup({
    nome: new FormControl('', [Validators.required]),
    nivel: new FormControl('', [Validators.required]),
    idCampus: new FormControl<number | null>(null, [Validators.required]),
    idCoordenador: new FormControl<number | null>(null, [Validators.required]),
  });

  showEsporteModal = false;
  editingEsporte: Esporte | null = null;
  esporteForm = new FormGroup({
    nome: new FormControl('', [Validators.required]),
    minAtletas: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    maxAtletas: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
  });

  showEventoModal = false;
  editingEvento: Evento | null = null;
  eventoForm = new FormGroup({
    nome: new FormControl('', [Validators.required]),
    nivelCompeticao: new FormControl('', [Validators.required]),
  });

  ngOnInit(): void {
    this.carregarDadosIniciais();
  }

  carregarDadosIniciais(): void {
    forkJoin({
      eventos: this.eventoService.getEventos(),
      esportes: this.esporteService.getEsportes(),
      campi: this.campusService.getCampi(),
      cursos: this.cursoService.getCursos(),
      coordenadores: this.coordenadorService.getCoordenadores()
    }).subscribe({
      next: ({ eventos, esportes, campi, cursos, coordenadores }) => {
        this.eventos = eventos;
        this.esportes = esportes;
        this.campi = campi;
        this.cursos = cursos;
        this.coordenadores = coordenadores;
      },
      error: (err: any) => console.error("Erro ao carregar dados iniciais:", err)
    });
  }

  changeMenu(menu: string): void {
    this.activeMenu = menu;
  }

  // --- Funções de Gestão de Torneio ---
  gerarGrupos(): void {
    if (!this.torneioForm.valid) {
      alert('Por favor, selecione um evento e um esporte.');
      return;
    }
    const { eventoId, esporteId } = this.torneioForm.value;
    if (confirm(`Tem a certeza que deseja gerar/refazer os grupos para o evento ${eventoId} e esporte ${esporteId}?`)) {
      this.torneioService.gerarGruposEJogos(eventoId!, esporteId!).subscribe({
        next: () => alert('Grupos e jogos gerados com sucesso!'),
        error: (err: any) => alert('Erro ao gerar grupos: ' + (err.error?.message || 'Erro desconhecido'))
      });
    }
  }

  gerarQuartas(): void {
    if (!this.torneioForm.valid) {
      alert('Por favor, selecione um evento e um esporte.');
      return;
    }
    const { eventoId, esporteId } = this.torneioForm.value;
    this.torneioService.gerarQuartas(eventoId!, esporteId!).subscribe({
      next: () => alert('Quartas de final geradas com sucesso!'),
      error: (err: any) => alert('Erro ao gerar quartas: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }

  gerarSemifinal(): void {
    if (!this.torneioForm.valid) {
      alert('Por favor, selecione um evento e um esporte.');
      return;
    }
    const { eventoId, esporteId } = this.torneioForm.value;
    this.torneioService.gerarSemifinal(eventoId!, esporteId!).subscribe({
      next: () => alert('Semifinal gerada com sucesso!'),
      error: (err: any) => alert('Erro ao gerar semifinal: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }

  gerarFinal(): void {
    if (!this.torneioForm.valid) {
      alert('Por favor, selecione um evento e um esporte.');
      return;
    }
    const { eventoId, esporteId } = this.torneioForm.value;
    this.torneioService.gerarFinal(eventoId!, esporteId!).subscribe({
      next: () => alert('Final gerada com sucesso!'),
      error: (err: any) => alert('Erro ao gerar final: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }

  // --- Funções de CRUD de Campus ---
  openCampusModal(campus: Campus | null = null): void {
    if (campus) {
      this.editingCampus = campus;
      this.campusForm.setValue({ nome: campus.nome });
    } else {
      this.editingCampus = null;
      this.campusForm.reset();
    }
    this.showCampusModal = true;
  }
  closeCampusModal(): void { this.showCampusModal = false; }
  saveCampus(): void {
    if (!this.campusForm.valid) return;
    const formData = this.campusForm.value as CampusForm;
    const action = this.editingCampus
      ? this.campusService.updateCampus(this.editingCampus.idCampus, formData)
      : this.campusService.createCampus(formData);
    action.subscribe({
      next: () => {
        alert(`Campus ${this.editingCampus ? 'atualizado' : 'criado'} com sucesso!`);
        this.closeCampusModal();
        this.carregarDadosIniciais();
      },
      error: (err: any) => alert('Erro ao salvar campus: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }
  deleteCampus(id: number): void {
    if (confirm('Tem a certeza que deseja excluir este campus?')) {
      this.campusService.deleteCampus(id).subscribe({
        next: () => {
          alert('Campus excluído com sucesso!');
          this.carregarDadosIniciais();
        },
        error: (err: any) => alert('Erro ao excluir campus: ' + (err.error?.message || 'Erro desconhecido'))
      });
    }
  }

  // --- Funções para o CRUD de Cursos ---
  openCursoModal(curso: Curso | null = null): void {
    if (curso) {
      this.editingCurso = curso;
      const campusSelecionado = this.campi.find(c => c.nome === curso.nomeCampus);
      const coordenadorSelecionado = this.coordenadores.find(c => c.nomeCompleto === curso.nomeCoordenador);
      this.cursoForm.setValue({
        nome: curso.nome,
        nivel: curso.nivel,
        idCampus: campusSelecionado?.idCampus || null,
        idCoordenador: coordenadorSelecionado?.idCoordenador || null
      });
    } else {
      this.editingCurso = null;
      this.cursoForm.reset();
    }
    this.showCursoModal = true;
  }
  closeCursoModal(): void { this.showCursoModal = false; }
  saveCurso(): void {
    if (!this.cursoForm.valid) return;
    const formData = this.cursoForm.value as CursoForm;
    const action = this.editingCurso
      ? this.cursoService.updateCurso(this.editingCurso.idCurso, formData)
      : this.cursoService.createCurso(formData);
    action.subscribe({
      next: () => {
        alert(`Curso ${this.editingCurso ? 'atualizado' : 'criado'} com sucesso!`);
        this.closeCursoModal();
        this.carregarDadosIniciais();
      },
      error: (err: any) => alert('Erro ao salvar curso: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }
  deleteCurso(id: number): void {
    if (confirm('Tem a certeza que deseja excluir este curso?')) {
      this.cursoService.deleteCurso(id).subscribe({
        next: () => {
          alert('Curso excluído com sucesso!');
          this.carregarDadosIniciais();
        },
        error: (err: any) => alert('Erro ao excluir curso: ' + (err.error?.message || 'Erro desconhecido'))
      });
    }
  }

  // --- Funções para o CRUD de Esportes ---
  openEsporteModal(esporte: Esporte | null = null): void {
    if (esporte) {
      this.editingEsporte = esporte;
      this.esporteForm.setValue({
        nome: esporte.nome,
        minAtletas: esporte.minAtletas,
        maxAtletas: esporte.maxAtletas
      });
    } else {
      this.editingEsporte = null;
      this.esporteForm.reset();
    }
    this.showEsporteModal = true;
  }
  closeEsporteModal(): void { this.showEsporteModal = false; }
  saveEsporte(): void {
    if (!this.esporteForm.valid) return;
    const formData = this.esporteForm.value as EsporteForm;
    const action = this.editingEsporte
      ? this.esporteService.updateEsporte(this.editingEsporte.idEsporte, formData)
      : this.esporteService.createEsporte(formData);
    action.subscribe({
      next: () => {
        alert(`Esporte ${this.editingEsporte ? 'atualizado' : 'criado'} com sucesso!`);
        this.closeEsporteModal();
        this.carregarDadosIniciais();
      },
      error: (err: any) => alert('Erro ao salvar esporte: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }
  deleteEsporte(id: number): void {
    if (confirm('Tem a certeza que deseja excluir este esporte?')) {
      this.esporteService.deleteEsporte(id).subscribe({
        next: () => {
          alert('Esporte excluído com sucesso!');
          this.carregarDadosIniciais();
        },
        error: (err: any) => alert('Erro ao excluir esporte: ' + (err.error?.message || 'Erro desconhecido'))
      });
    }
  }

  // --- Funções para o CRUD de Eventos ---
  openEventoModal(evento: Evento | null = null): void {
    if (evento) {
      this.editingEvento = evento;
      this.eventoForm.setValue({
        nome: evento.nome,
        nivelCompeticao: evento.nivelCompeticao
      });
    } else {
      this.editingEvento = null;
      this.eventoForm.reset();
    }
    this.showEventoModal = true;
  }
  closeEventoModal(): void { this.showEventoModal = false; }
  saveEvento(): void {
    if (!this.eventoForm.valid) return;
    const formData = this.eventoForm.value as EventoForm;
    const action = this.editingEvento
      ? this.eventoService.updateEvento(this.editingEvento.idEvento, formData)
      : this.eventoService.createEvento(formData);
    action.subscribe({
      next: () => {
        alert(`Evento ${this.editingEvento ? 'atualizado' : 'criado'} com sucesso!`);
        this.closeEventoModal();
        this.carregarDadosIniciais();
      },
      error: (err: any) => alert('Erro ao salvar evento: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }
  deleteEvento(id: number): void {
    if (confirm('Tem a certeza que deseja excluir este evento?')) {
      this.eventoService.deleteEvento(id).subscribe({
        next: () => {
          alert('Evento excluído com sucesso!');
          this.carregarDadosIniciais();
        },
        error: (err: any) => alert('Erro ao excluir evento: ' + (err.error?.message || 'Erro desconhecido'))
      });
    }
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
