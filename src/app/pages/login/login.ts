import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class Login {

  authService = inject(AuthService);
  router = inject(Router);

  loginForm = new FormGroup({
    matricula: new FormControl('', [Validators.required]),
    senha: new FormControl('', [Validators.required])
  });


  onSubmit() {
    if (this.loginForm.valid) {
      const credentials = {
        matricula: this.loginForm.value.matricula!,
        senha: this.loginForm.value.senha!
      };

      this.authService.login(credentials).subscribe({
        next: (user) => {
          console.log('Login bem-sucedido! Utilizador:', user);
          this.authService.setCurrentUser(user);

          
          if (user.tipoUsuario === 'ATLETA') {
            console.log('Redirecionando para o painel do atleta...');
            this.router.navigate(['/athlete/dashboard']);
            
          } else if (user.tipoUsuario === 'COORDENADOR') {
            console.log('Redirecionando para o painel do coordenador...');
            this.router.navigate(['/coordinator/dashboard']);

          } else if (user.tipoUsuario === 'ARBITRO') { 
            this.router.navigate(['/referee/dashboard']);

          }  else if (user.tipoUsuario === 'ADMINISTRADOR') { // Usa o nome exato do seu Enum
            console.log('Redirecionando para o painel do organizador...');
            this.router.navigate(['/admin/dashboard']);

          }  else {
            
            console.error('Tipo de utilizador não reconhecido para redirecionamento:', user.tipoUsuario);
            // Por segurança, se não soubermos para onde ir, voltamos ao login
            this.router.navigate(['/login']);
          }
        },
        error: (err) => {
          console.error('Erro no login:', err);
          alert('Matrícula ou senha inválida. Tente novamente.');
        }
      });
    }
  }
}