import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <aside class="sidebar bg-bg-secondary border-r border-border-glass p-6 pr-4 flex-col sticky top-0 h-screen hidden md:flex w-[220px]">
      <div class="sidebar-header text-center mb-8">
        <h2 class="sidebar-username font-game text-sm font-bold text-primary-gold tracking-wide drop-shadow-glow-gold mb-1">{{ 'LOGIN.TITLE' | translate }}</h2>
        <div class="sidebar-divider h-px bg-gradient-to-r from-transparent via-border-glass to-transparent my-2"></div>
      </div>
      
      <nav class="flex-1 flex flex-col gap-1">
        <a routerLink="/hud" routerLinkActive="active" class="nav-btn flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass hover:text-text-primary">
          <span class="icon w-6 text-center text-lg">🛡️</span> <span class="nav-label">{{ 'SIDEBAR.STATUS' | translate }}</span>
        </a>
        <a routerLink="/dieta" routerLinkActive="active" class="nav-btn flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass hover:text-text-primary">
          <span class="icon w-6 text-center text-lg">🍗</span> <span class="nav-label">{{ 'SIDEBAR.DIARY' | translate }}</span>
        </a>
        <a routerLink="/treino" routerLinkActive="active" class="nav-btn flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass hover:text-text-primary">
          <span class="icon w-6 text-center text-lg">⚔️</span> <span class="nav-label">{{ 'SIDEBAR.WORKOUT' | translate }}</span>
        </a>
        <a routerLink="/rankings" routerLinkActive="active" class="nav-btn flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass hover:text-text-primary">
          <span class="icon w-6 text-center text-lg">🏆</span> <span class="nav-label">{{ 'SIDEBAR.RANKING' | translate }}</span>
        </a>
        <a routerLink="/perfil" routerLinkActive="active" class="nav-btn flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass hover:text-text-primary">
          <span class="icon w-6 text-center text-lg">👤</span> <span class="nav-label">Perfil</span>
        </a>
      </nav>
      
      <div class="mt-auto flex flex-col gap-1 pt-4 border-t border-border-glass">
        <button (click)="toggleTheme()" class="nav-btn flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass hover:text-primary-blue">
          <div class="flex items-center gap-2"><span class="icon w-6 text-center text-lg">🌓</span> <span class="nav-label">{{ 'SETTINGS.THEME' | translate }}</span></div>
        </button>

        <button (click)="toggleLanguage()" class="nav-btn flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-transparent text-text-secondary font-main text-[0.85rem] font-medium transition-all hover:bg-bg-glass relative uppercase">
          <div class="flex items-center gap-2"><span class="icon w-6 text-center text-lg">🌐</span> <span class="nav-label">{{ 'SETTINGS.LANGUAGE' | translate }} ({{ currentLang() }})</span></div>
        </button>

        <button (click)="logout()" class="nav-btn-logout mt-2 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-red-900/30 border border-red-900/40 text-[#ff6b6b] font-main text-[0.85rem] font-medium transition-all hover:bg-red-900/50">
          <span class="icon w-6 text-center text-lg">🚪</span> <span class="nav-label">{{ 'SETTINGS.LOGOUT' | translate }}</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .nav-btn.active {
      background-color: rgba(255, 215, 0, 0.08);
      color: #FFD700;
      border-left: 3px solid #FFD700;
      padding-left: calc(0.875rem - 3px);
    }
  `]
})
export class SidebarComponent {
  
  constructor(
    private authService: AuthService, 
    private router: Router,
    private themeService: ThemeService,
    private translate: TranslateService
  ) {}

  currentLang(): string {
    return this.translate.currentLang || this.translate.defaultLang || 'pt';
  }

  toggleTheme() {
    this.themeService.toggleTheme();
  }

  toggleLanguage() {
    const newLang = this.currentLang() === 'pt' ? 'en' : 'pt';
    this.translate.use(newLang);
    localStorage.setItem('rpg_diet_lang', newLang);
  }

  async logout() {
    await this.authService.signOut();
    this.router.navigate(['/login']);
  }
}
