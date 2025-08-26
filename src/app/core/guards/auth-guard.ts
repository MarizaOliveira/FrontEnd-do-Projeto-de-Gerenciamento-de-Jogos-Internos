import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
// Caminho corrigido para encontrar o AuthService no ficheiro auth.ts
import { AuthService } from '../../services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);


  if (authService.isLoggedIn()) {
    // Se estiver logado, permite a navegação.
    return true;
  } else {
    // Se não estiver logado, redireciona para a página de login.
    router.navigate(['/login']);
    // E bloqueia a navegação para a página protegida.
    return false;
  }
};