import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { anamneseGuard } from './core/guards/anamnese.guard';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  { 
    path: '', 
    loadComponent: () => import('./features/boot/boot.component') 
  },
  { 
    path: 'login', 
    loadComponent: () => import('./features/auth/login.component') 
  },
  { 
    path: 'register', 
    loadComponent: () => import('./features/auth/register.component') 
  },
  { 
    path: 'forgot-password', 
    loadComponent: () => import('./features/auth/forgot-password.component') 
  },
  {
    path: 'anamnese',
    canActivate: [authGuard],
    loadComponent: () => import('./features/anamnese/anamnese.component')
  },
  { 
    path: '', 
    component: AppShellComponent, 
    canActivate: [authGuard, anamneseGuard],
    children: [
      { 
        path: 'hud', 
        loadComponent: () => import('./features/hud/hud.component') 
      },
      { 
        path: 'dieta', 
        loadComponent: () => import('./features/dieta/dieta.component') 
      },
      { 
        path: 'treino', 
        loadComponent: () => import('./features/treino/treino.component') 
      },
      { 
        path: 'rankings', 
        loadComponent: () => import('./features/rankings/rankings.component') 
      },
      { 
        path: 'perfil', 
        loadComponent: () => import('./features/perfil/perfil.component') 
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
