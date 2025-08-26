import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService, User } from '../../services/auth';
import { AtletaService, AtletaCompleto } from '../../services/atleta';
import { CoordenadorService } from '../../services/coordenador';

@Component({
  selector: 'app-coordenador-painel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './coordenador-painel.html',
  styleUrls: ['./coordenador-painel.scss']
})
export class CoordenadorPainelComponent implements OnInit {

  // Injeção de dependências
  private authService = inject(AuthService);
  private router = inject(Router);
  private atletaService = inject(AtletaService);
  private coordenadorService = inject(CoordenadorService);

  // Propriedades do componente
  currentUser: User | null = null;
  atletasDoCurso: AtletaCompleto[] = [];
  isLoading = true;
  nomeCurso = '';

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();

    if (this.currentUser && this.currentUser.tipoUsuario === 'COORDENADOR' && this.currentUser.idCurso) {
      this.carregarAtletas(this.currentUser.idCurso);
    } else {
      console.error('Acesso negado: Utilizador não é um coordenador ou não tem curso associado.');
      this.router.navigate(['/login']);
    }
  }

  carregarAtletas(idCurso: number): void {
    this.isLoading = true;
    this.atletaService.getAtletasPorCurso(idCurso).subscribe({
      next: (atletas) => {
        this.atletasDoCurso = atletas;
        if (atletas.length > 0) {
          this.nomeCurso = atletas[0].nomeCurso;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar atletas do curso:', err);
        this.isLoading = false;
      }
    });
  }

  toggleTecnicoStatus(atleta: AtletaCompleto): void {
    if (!this.currentUser) return;

    const acao = atleta.tecnicoHabilitado
      ? this.coordenadorService.desabilitarTecnico(this.currentUser.id, atleta.idAtleta)
      : this.coordenadorService.habilitarTecnico(this.currentUser.id, atleta.idAtleta);

    acao.subscribe({
      next: () => {
        if (this.currentUser?.idCurso) {
          this.carregarAtletas(this.currentUser.idCurso);
        }
      },
      error: (err) => {
        console.error('Erro ao alterar status de técnico:', err);
        alert('Ocorreu um erro ao tentar alterar o status do técnico.');
      }
    });
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}