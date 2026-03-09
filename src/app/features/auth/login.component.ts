import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

class AuthDomainError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = 'AuthDomainError';
  }
}

@Component({
// ... (keep the rest of the component definition identical, we'll patch the method below)
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="card-rpg w-full max-w-md text-center py-12 px-10">
        <h1 class="font-game text-3xl font-black text-primary-gold drop-shadow-glow-gold mb-2">{{ 'LOGIN.TITLE' | translate }}</h1>
        <p class="text-text-secondary text-sm mb-8">{{ 'LOGIN.SUBTITLE' | translate }}</p>
        
        <form (ngSubmit)="loginAccount()" #form="ngForm" class="flex flex-col gap-4 text-left mb-6">
          <div class="form-group mb-0">
            <label class="form-label">{{ 'LOGIN.USERNAME' | translate }}</label>
            <input type="text" name="username" [(ngModel)]="username" required class="form-input" placeholder="Herói123 ou seu@email.com">
          </div>
          
          <div class="form-group mb-0">
            <label class="form-label">{{ 'LOGIN.PASSWORD' | translate }}</label>
            <input type="password" name="password" [(ngModel)]="password" required class="form-input" placeholder="Sua senha secreta">
          </div>

          <div class="flex justify-end mt-1 mb-2">
            <a routerLink="/forgot-password" class="text-xs text-primary-blue hover:text-white transition-colors">{{ 'LOGIN.FORGOT_PASSWORD' | translate }}</a>
          </div>

          <div *ngIf="errorMsg" class="alert alert-error text-red-500 text-sm font-semibold text-center">{{ errorMsg }}</div>

          <button type="submit" [disabled]="!form.valid || isLoading" class="btn-rpg btn-primary mt-2">
            {{ isLoading ? ('LOGIN.BTN_LOADING' | translate) : ('LOGIN.BTN_ENTER' | translate) }}
          </button>
        </form>

        <div class="flex items-center gap-4 mb-6">
          <div class="h-px bg-border-glass flex-1"></div>
          <span class="text-xs text-text-muted font-game tracking-widest uppercase">{{ 'LOGIN.OR' | translate }}</span>
          <div class="h-px bg-border-glass flex-1"></div>
        </div>
        
        <div class="flex flex-col gap-4 mb-8">
          <button (click)="loginGoogle()" 
            class="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white text-gray-800 rounded-lg font-semibold border-none cursor-pointer transition-transform hover:scale-[0.98]">
             <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google Logo" class="w-5 h-5"/>
             Google
          </button>
          
          <button (click)="loginGithub()" 
            class="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#24292e] text-white rounded-lg font-semibold border-none cursor-pointer transition-transform hover:scale-[0.98]">
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd" /></svg>
             GitHub
          </button>
        </div>

        <p class="text-text-secondary text-sm">
          {{ 'LOGIN.NO_ACCOUNT' | translate }} <a routerLink="/register" class="text-primary-gold hover:text-white transition-colors font-bold">{{ 'LOGIN.CREATE_LINK' | translate }}</a>
        </p>
      </div>
    </div>
  `
})
export default class LoginComponent {
  username = '';
  password = '';
  isLoading = false;
  errorMsg = '';

  constructor(
    private authService: AuthService, 
    private supabase: SupabaseService,
    private router: Router
  ) {
    if (this.authService.currentUser) {
      this.router.navigate(['/hud']);
    }
  }

  async loginAccount() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.errorMsg = '';
    
    try {
      let authEmail = this.username.trim();
      
      const isEmail = authEmail.includes('@');
      if (!isEmail) {
        // Resolvendo Username para o Email Dummy gerado
        const { data: existingUser, error: resolveError } = await this.supabase.client
          .from('profiles')
          .select('username')
          .ilike('username', authEmail)
          .maybeSingle();
        
        if (resolveError || !existingUser) {
          throw new AuthDomainError('Usuário não encontrado na guilda.', resolveError?.code);
        }
        
        const sanitizeEmail = authEmail.toLowerCase().replace(/[^a-z0-9_]/g, '');
        authEmail = `${sanitizeEmail}@example.com`;
      }

      const { data, error } = await this.authService.signInWithEmail(authEmail, this.password);
      
      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw new AuthDomainError('Senha ou usuário inválidos.', error.status?.toString());
        } else {
          throw new AuthDomainError(error.message, error.status?.toString());
        }
      } 
      
      if (data && data.session) {
         await this.router.navigate(['/hud']);
      } else {
         throw new AuthDomainError('Sessão não pôde ser iniciada.', 'NO_SESSION');
      }
      
    } catch (err: any) {
      console.error("Login Error: ", err);
      if (err instanceof AuthDomainError) {
        this.errorMsg = err.message;
      } else {
        this.errorMsg = err.message || 'Erro ao fazer login. Tente novamente.';
      }
    } finally {
      this.isLoading = false;
    }
  }

  async loginGoogle() {
    const { error } = await this.authService.signInWithGoogle();
    if (error) this.errorMsg = "OAuth API: " + error.message;
  }

  async loginGithub() {
    const { error } = await this.authService.signInWithGithub();
    if (error) this.errorMsg = "OAuth API: " + error.message;
  }
}

