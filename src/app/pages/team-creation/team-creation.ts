import { Component, OnInit, inject } from '@angular/core';
// 1. O CommonModule já está aqui, mas vamos garantir que está no sítio certo
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AtletaService, AtletaCompleto } from '../../services/atleta';
import { AuthService } from '../../services/auth';
import { Esporte, EsporteService } from '../../services/esporte';
import { EquipeService } from '../../services/equipe';
import { Evento, EventoService } from '../../services/evento';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-team-creation',
  standalone: true,
  // 2. CORRIGIDO: Garantimos que o CommonModule está na lista de imports
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './team-creation.html',
  styleUrls: ['./team-creation.scss']
})
export class TeamCreationComponent implements OnInit {
  // O resto do seu código TypeScript continua exatamente igual...
  authService = inject(AuthService);
  atletaService = inject(AtletaService);
  esporteService = inject(EsporteService);
  equipeService = inject(EquipeService);
  eventoService = inject(EventoService);
  router = inject(Router);

  currentUser: AtletaCompleto | null = null;
  todosOsEventos: Evento[] = [];
  eventosFiltrados: Evento[] = [];
  esportes: Esporte[] = [];
  outrosAtletasDoCurso: AtletaCompleto[] = [];
  nomeCurso = '';
  form: FormGroup | null = null;
  selectedAtletas = new Set<number>();
  
  esporteSelecionado: Esporte | null = null;
  mensagemDeErroAtletas: string | null = null;

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.atletaService.getAtletaById(user.id).subscribe(tecnico => {
      this.currentUser = tecnico;
      this.nomeCurso = tecnico.nomeCurso;
      this.selectedAtletas.add(tecnico.idAtleta);

      forkJoin({
        eventos: this.eventoService.getEventos(),
        esportes: this.esporteService.getEsportes(),
        atletas: tecnico.idCurso ? this.atletaService.getAtletasPorCurso(tecnico.idCurso) : []
      }).subscribe(({ eventos, esportes, atletas }) => {
        this.todosOsEventos = eventos;
        this.eventosFiltrados = this.todosOsEventos.filter(
          evento => evento.nivelCompeticao.toUpperCase() === tecnico.nivelCurso.toUpperCase()
        );
        this.esportes = esportes;
        this.outrosAtletasDoCurso = atletas.filter(a => a.idAtleta !== tecnico.idAtleta);
        
        this.inicializarFormulario();
      });
    });
  }

  inicializarFormulario(): void {
    this.form = new FormGroup({
      nome: new FormControl('', [Validators.required]),
      idEvento: new FormControl(null, [Validators.required]),
      idEsporte: new FormControl(null, [Validators.required]),
    });

    this.form.get('idEsporte')?.valueChanges.subscribe(esporteId => {
      this.esporteSelecionado = this.esportes.find(e => e.idEsporte === esporteId) || null;
      this.validarNumeroDeAtletas();
    });
  }

  onAthleteChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const atletaId = Number(input.value);
    if (input.checked) {
      this.selectedAtletas.add(atletaId);
    } else {
      this.selectedAtletas.delete(atletaId);
    }
    this.validarNumeroDeAtletas();
  }

  validarNumeroDeAtletas(): void {
    if (!this.esporteSelecionado) {
      this.mensagemDeErroAtletas = null;
      return;
    }
    const total = this.selectedAtletas.size;
    const { minAtletas, maxAtletas } = this.esporteSelecionado;

     if (total < minAtletas) {
      // CORRIGIDO: Uso de backticks
      this.mensagemDeErroAtletas = `São necessários no mínimo ${minAtletas} atletas. Selecionados: ${total}.`;
    } else if (total > maxAtletas) {
      // CORRIGIDO: Uso de backticks
      this.mensagemDeErroAtletas = `São permitidos no máximo ${maxAtletas} atletas. Selecionados: ${total}.`;
    } else {
      this.mensagemDeErroAtletas = null;
    }
  }

  onSubmit(): void {
    if (this.form?.invalid || this.mensagemDeErroAtletas) {
      alert('Por favor, corrija os erros no formulário antes de continuar.');
      return;
    }
    if (this.currentUser) {
      const formData = {
        nome: this.form?.value.nome,
        idEsporte: this.form?.value.idEsporte,
        idEvento: this.form?.value.idEvento,
        idAtletas: Array.from(this.selectedAtletas),
        idAtletaTecnico: this.currentUser.idAtleta,
        idCurso: this.currentUser.idCurso,
      };

      this.equipeService.criarEquipe(formData).subscribe({
        next: () => {
          alert('Equipa criada com sucesso!');
          this.router.navigate(['/athlete/dashboard']);
        },
        error: (err: any) => {
          alert('Erro ao criar equipa: ' + (err.error?.message || 'Verifique os dados e tente novamente.'));
        }
      });
    }
  }
}