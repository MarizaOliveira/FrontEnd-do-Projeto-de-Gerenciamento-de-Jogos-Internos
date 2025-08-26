import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService, RegisterForm } from '../../services/auth';
import { Curso, CursoService } from '../../services/curso';
import { Campus, CampusService } from '../../services/campus';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.html',
  styleUrls: ['./register.scss']
})
export class Register implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cursoService = inject(CursoService);
  private campusService = inject(CampusService);

  campi: Campus[] = [];
  cursos: Curso[] = [];

  registerForm = new FormGroup({
    nomeCompleto: new FormControl('', [Validators.required]),
    apelido: new FormControl('', [Validators.required]),
    matricula: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    telefone: new FormControl('', [Validators.required]),
    senha: new FormControl('', [Validators.required, Validators.minLength(6)]),
    idCampus: new FormControl<number | null>(null, [Validators.required]),
    idCurso: new FormControl<number | null>({ value: null, disabled: true }, [Validators.required])
  });

  ngOnInit(): void {
    // 1. Carrega a lista de campi assim que a página inicia
    this.campusService.getCampi().subscribe(listaCampi => {
      this.campi = listaCampi;
    });

    // 2. "Escuta" por mudanças no seletor de campus
    this.registerForm.get('idCampus')?.valueChanges.subscribe(campusId => {
      const cursoControl = this.registerForm.get('idCurso');
      cursoControl?.reset(); // Limpa a seleção de curso anterior

      if (campusId) {
        // Se um campus foi selecionado, busca os cursos dele
        this.cursoService.listarCursosPorCampus(campusId).subscribe(listaCursos => {
          this.cursos = listaCursos;
          cursoControl?.enable(); // Habilita o seletor de cursos
        });
      } else {
        this.cursos = [];
        cursoControl?.disable(); // Desabilita se nenhum campus estiver selecionado
      }
    });
  }

   onSubmit() {
    if (this.registerForm.valid) {
      // Usamos getRawValue() para obter os valores de campos desabilitados (como o idCurso)
      const formData = this.registerForm.getRawValue() as RegisterForm;
      
      this.authService.registerUser(formData).subscribe({
        next: () => {
          alert('Registo efetuado com sucesso! Agora pode fazer o login.');
          this.router.navigate(['/login']);
        },
        error: (err: any) => {
          console.error('Erro ao registar:', err);
          // Mostra a mensagem de erro que vem do seu back-end, se existir
          alert('Erro ao registar: ' + (err.error.message || 'Verifique os dados e tente novamente.'));
        }
      });
    } else {
      console.log('Formulário de registo inválido.');
    }
  }
}