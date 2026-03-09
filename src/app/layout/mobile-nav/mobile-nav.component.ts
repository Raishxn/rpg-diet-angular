import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  template: `
    <nav class="mobile-bottom-nav flex md:hidden fixed bottom-0 left-0 right-0 bg-bg-secondary border-t border-border-glass z-50 p-2 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md">
      <a routerLink="/hud" routerLinkActive="active" class="mobile-nav-btn flex-1 flex flex-col items-center justify-center gap-px p-1.5 bg-transparent border-none text-text-muted font-main text-[0.6rem] font-semibold cursor-pointer transition-all min-h-[44px]">
        <span class="m-icon text-[1.4rem] leading-none">🛡️</span>
        <span class="m-label tracking-[0.3px]">{{ 'SIDEBAR.STATUS' | translate }}</span>
      </a>
      
      <a routerLink="/dieta" routerLinkActive="active" class="mobile-nav-btn flex-1 flex flex-col items-center justify-center gap-px p-1.5 bg-transparent border-none text-text-muted font-main text-[0.6rem] font-semibold cursor-pointer transition-all min-h-[44px]">
        <span class="m-icon text-[1.4rem] leading-none">🍗</span>
        <span class="m-label tracking-[0.3px]">{{ 'SIDEBAR.DIARY' | translate }}</span>
      </a>
      
      <a routerLink="/treino" routerLinkActive="active" class="mobile-nav-btn flex-1 flex flex-col items-center justify-center gap-px p-1.5 bg-transparent border-none text-text-muted font-main text-[0.6rem] font-semibold cursor-pointer transition-all min-h-[44px]">
        <span class="m-icon text-[1.4rem] leading-none">⚔️</span>
        <span class="m-label tracking-[0.3px]">{{ 'SIDEBAR.WORKOUT' | translate }}</span>
      </a>
      
      <button (click)="toggleMenu()" class="mobile-nav-btn flex-1 flex flex-col items-center justify-center gap-px p-1.5 bg-transparent border-none text-text-muted font-main text-[0.6rem] font-semibold cursor-pointer transition-all min-h-[44px]">
        <span class="m-icon text-[1.4rem] leading-none">☰</span>
        <span class="m-label tracking-[0.3px]">{{ 'SIDEBAR.MENU' | translate }}</span>
      </button>
      
      <!-- Mobile Dropdown Menu -->
      <div class="mobile-menu-dropdown fixed bottom-[62px] right-2 bg-bg-secondary border border-border-glass rounded-xl p-2 z-[1001] min-w-[170px] flex-col gap-1 backdrop-blur-md shadow-[0_-8px_32px_rgba(0,0,0,0.5)]"
           [class.flex]="isMenuOpen" [class.hidden]="!isMenuOpen">
        
        <a routerLink="/rankings" routerLinkActive="active" (click)="toggleMenu()" class="mobile-menu-item flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-transparent border-none text-text-secondary font-main text-[0.85rem] font-medium cursor-pointer w-full text-left">
          <span class="icon">🏆</span> {{ 'SIDEBAR.RANKING' | translate }}
        </a>
        
        <a routerLink="/perfil" routerLinkActive="active" (click)="toggleMenu()" class="mobile-menu-item flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-transparent border-none text-text-secondary font-main text-[0.85rem] font-medium cursor-pointer w-full text-left">
          <span class="icon">👤</span> Perfil
        </a>
        
        <hr class="border-border-glass my-1"/>

        <button (click)="toggleTheme()" class="mobile-menu-item flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-transparent border-none text-text-secondary font-main text-[0.85rem] font-medium cursor-pointer w-full text-left">
          <span class="icon">🌓</span> {{ 'SETTINGS.THEME' | translate }}
        </button>

        <button (click)="toggleLanguage()" class="mobile-menu-item flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-transparent border-none text-text-secondary font-main text-[0.85rem] font-medium cursor-pointer w-full text-left">
          <span class="icon">🌐</span> {{ 'SETTINGS.LANGUAGE' | translate }} ({{ currentLang() }})
        </button>

        <hr class="border-border-glass my-1"/>

        <button (click)="logout()" class="mobile-menu-item logout flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-transparent border-none text-[#ff6b6b] font-main text-[0.85rem] font-medium cursor-pointer w-full text-left">
          <span class="icon">🚪</span> {{ 'SETTINGS.LOGOUT' | translate }}
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .mobile-nav-btn.active { color: #FFD700; }
    .mobile-menu-item.active { color: #FFD700; }
  `]
})
export class MobileNavComponent {
  isMenuOpen = false;
  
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
    this.toggleMenu();
  }

  toggleLanguage() {
    const newLang = this.currentLang() === 'pt' ? 'en' : 'pt';
    this.translate.use(newLang);
    localStorage.setItem('rpg_diet_lang', newLang);
    this.toggleMenu();
  }
  
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  async logout() {
    await this.authService.signOut();
    this.router.navigate(['/login']);
  }
}

