import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

// Importamos todos os componentes necessários
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { AthleteDashboard } from './pages/athlete-dashboard/athlete-dashboard';
import { CoordenadorPainelComponent } from './pages/coordenador-painel/coordenador-painel';
// 1. Importamos o componente da página de criação de equipa
import { TeamCreationComponent } from './pages/team-creation/team-creation';

// ... (imports)
import { RefereeDashboardComponent } from './pages/referee-dashboard/referee-dashboard';

import { PublicViewComponent } from './pages/public-view/public-view';

import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard';




export const routes: Routes = [
// ==========================================
  // Rotas Públicas
  // ==========================================
  // 2. A nossa nova página pública é agora a página principal
  { path: '', component: PublicViewComponent },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  // Rotas Privadas
  {
    path: 'athlete/dashboard',
    component: AthleteDashboard,
    canActivate: [authGuard]
  },
  {
    path: 'coordinator/dashboard',
    component: CoordenadorPainelComponent,
    canActivate: [authGuard]
  },
  // 2. ADICIONADO: A rota que faltava para a página de criação de equipa
  {
    path: 'athlete/team-creation',
    component: TeamCreationComponent,
    canActivate: [authGuard]
  },

  {
    path: 'referee/dashboard',
    component: RefereeDashboardComponent,
    canActivate: [authGuard]
  },
  
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard]
  },

  // Rotas de Redirecionamento
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];