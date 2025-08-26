import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../../services/auth';
import { Router, RouterModule } from '@angular/router';
import { AtletaService, AtletaCompleto, AtletaUpdateForm, Equipe } from '../../services/atleta';
import { EquipeService } from '../../services/equipe'; // Importamos o EquipeService
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-athlete-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './athlete-dashboard.html',
  styleUrls: ['./athlete-dashboard.scss']
})
export class AthleteDashboard implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);
  atletaService = inject(AtletaService);
  equipeService = inject(EquipeService); // Injetado

  atleta: AtletaCompleto | null = null;
  isLoading = true;
  showDeleteConfirm = false;
  showEditModal = false;
  equipeAbertaId: number | null = null;

  editForm = new FormGroup({
    nomeCompleto: new FormControl('', [Validators.required]),
    apelido: new FormControl('', [Validators.required]),
    telefone: new FormControl('', [Validators.required]),
  });

  // Propriedades para o modal de Edição de Equipa
  showEquipeEditModal = false;
  editingEquipe: Equipe | null = null;
  equipeForm = new FormGroup({
    nome: new FormControl('', [Validators.required]),
  });

  ngOnInit(): void { this.carregarDadosAtleta(); }

  carregarDadosAtleta(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.atletaService.getAtletaById(currentUser.id).subscribe({
        next: (dadosAtleta) => {
          this.atleta = dadosAtleta;
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error('Erro ao buscar dados do atleta:', err);
          this.isLoading = false;
        }
      });
    } else {
      this.router.navigate(['/login']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']); // Redireciona para a página pública
  }


  // --- Funções de Gestão de Equipa ---
  openEquipeEditModal(equipe: Equipe): void {
    this.editingEquipe = equipe;
    this.equipeForm.setValue({ nome: equipe.nome });
    this.showEquipeEditModal = true;
  }

  closeEquipeEditModal(): void {
    this.showEquipeEditModal = false;
  }

  saveEquipe(): void {
    if (!this.equipeForm.valid || !this.editingEquipe) return;
    
    // O seu EquipeForm espera mais campos, mas para editar apenas o nome,
    // podemos enviar um objeto parcial se o seu backend permitir.
    // Se não permitir, teríamos de enviar todos os outros campos como 'null' ou '0'.
    const formData = { nome: this.equipeForm.value.nome! };

    this.equipeService.updateEquipe(this.editingEquipe.idEquipe, formData).subscribe({
      next: () => {
        alert('Equipe atualizada com sucesso!');
        this.closeEquipeEditModal();
        this.carregarDadosAtleta(); // Recarrega os dados
      },
      error: (err: any) => alert('Erro ao atualizar a equipe: ' + (err.error?.message || 'Erro desconhecido'))
    });
  }

  deleteEquipe(idEquipe: number): void {
    if (confirm('Tem a certeza que deseja excluir esta equipa? Esta ação não pode ser desfeita.')) {
      this.equipeService.deleteEquipe(idEquipe).subscribe({
        next: () => {
          alert('Equipa excluída com sucesso!');
          this.carregarDadosAtleta(); // Recarrega os dados
        },
        error: (err: any) => alert('Erro ao excluir a equipa: ' + (err.error?.message || 'Erro desconhecido'))
      });
    }
  }


  // Funções de Exclusão do atleta
  onDeleteClick(): void { this.showDeleteConfirm = true; }
  cancelDelete(): void { this.showDeleteConfirm = false; }
  confirmDelete(): void {
    if (this.atleta) {
      this.atletaService.deleteAtleta(this.atleta.idAtleta).subscribe({
        next: () => {
          alert('Conta excluída com sucesso.');
          this.logout();
        },
        error: (err) => {
          alert('Ocorreu um erro ao tentar excluir a sua conta.');
          this.showDeleteConfirm = false;
        }
      });
    }
  }

  // Funções de Edição de dados do atleta
  onEditClick(): void {
    if (this.atleta) {
      this.editForm.setValue({
        nomeCompleto: this.atleta.nomeCompleto,
        apelido: this.atleta.apelido,
        telefone: this.atleta.telefone
      });
      this.showEditModal = true;
    }
  }

  cancelEdit(): void {
    this.showEditModal = false;
  }

  onSubmitEdit(): void {
    if (this.editForm.valid && this.atleta) {
      const formData = this.editForm.value as AtletaUpdateForm;
      this.atletaService.updateAtleta(this.atleta.idAtleta, formData).subscribe({
        next: (atletaAtualizado) => {
          this.atleta = atletaAtualizado;
          alert('Perfil atualizado com sucesso!');
          this.showEditModal = false;
        },
        error: (err) => {
          console.error('Erro ao atualizar o perfil:', err);
          alert('Ocorreu um erro ao atualizar o perfil. Tente novamente.');
        }
      });
    }
  }

  // ===============================================================
  // 2. NOVA FUNÇÃO ADICIONADA PARA O ACORDEÃO
  // ===============================================================
  /**
   * Chamado ao clicar no cabeçalho de uma equipa.
   * Abre a equipa clicada ou fecha-a se já estiver aberta.
   * @param idEquipe O ID da equipa que foi clicada.
   */
  toggleEquipe(idEquipe: number): void {
    if (this.equipeAbertaId === idEquipe) {
      // Se a equipa clicada já está aberta, fecha-a
      this.equipeAbertaId = null;
    } else {
      // Se outra equipa estiver aberta, ou nenhuma, abre a equipa clicada
      this.equipeAbertaId = idEquipe;
    }
  }
}