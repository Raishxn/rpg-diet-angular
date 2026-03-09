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
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslateModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="card-rpg w-full max-w-md text-center py-12 px-10">
        <h1 class="font-game text-2xl font-black text-primary-gold drop-shadow-glow-gold mb-2">NOVO HERÓI</h1>
        <p class="text-text-secondary text-sm mb-8">Registre-se e inicie sua jornada.</p>
        
        <form (ngSubmit)="registerAccount()" #form="ngForm" class="flex flex-col gap-4 text-left mb-6">
          <div class="form-group mb-0">
            <label class="form-label">{{ 'LOGIN.USERNAME_REG' | translate }}</label>
            <input type="text" name="username" [(ngModel)]="username" required minlength="3" class="form-input" placeholder="Seu nome no jogo (Ex: Heroi123)">
          </div>
          
          <div class="form-group mb-0">
            <label class="form-label">{{ 'LOGIN.PASSWORD' | translate }}</label>
            <input type="password" name="password" [(ngModel)]="password" required minlength="6" class="form-input" placeholder="Mínimo de 6 caracteres">
          </div>
          
          <div class="form-group mb-0">
            <label class="form-label">Confirmar Senha</label>
            <input type="password" name="confirmPassword" [(ngModel)]="confirmPassword" required minlength="6" class="form-input" placeholder="Repita a senha secreta">
          </div>

          <div *ngIf="errorMsg" class="alert alert-error text-red-500 text-sm font-semibold text-center mt-2">{{ errorMsg }}</div>
          <div *ngIf="successMsg" class="alert alert-success text-primary-green text-sm font-semibold text-center mt-2">{{ successMsg }}</div>

          <button type="submit" [disabled]="!form.valid || isLoading" class="btn-rpg btn-primary mt-4">
            {{ isLoading ? 'Forjando...' : 'Criar Personagem' }}
          </button>
        </form>

        <p class="text-text-secondary text-sm mt-6">
          Já possui registro na guilda? <a routerLink="/login" class="text-primary-blue hover:text-white transition-colors font-bold">Fazer Login</a>
        </p>
      </div>
    </div>
  `
})
export default class RegisterComponent {
  username = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  errorMsg = '';
  successMsg = '';

  constructor(
    private authService: AuthService, 
    private supabase: SupabaseService,
    private router: Router
  ) {
    if (this.authService.currentUser) {
      this.router.navigate(['/hud']);
    }
  }

  async registerAccount() {
    if (this.isLoading) return;
    
    this.errorMsg = '';
    this.successMsg = '';

    if (this.password !== this.confirmPassword) {
      this.errorMsg = 'As senhas não coincidem.';
      return;
    }

    // Format username to basic ascii
    const safeUsername = this.username.trim();
    if (safeUsername.length < 3) {
      this.errorMsg = 'Nome de usuário deve ter pelo menos 3 caracteres.';
      return;
    }

    this.isLoading = true;
    
    try {
      // 1. Check if username is already taken natively
      const { data: existingUser, error: existError } = await this.supabase.client
        .from('profiles')
        .select('username')
        .ilike('username', safeUsername)
        .maybeSingle();

      if (existError) {
         console.warn("Exist error:", existError);
      }

      if (existingUser) {
        throw new AuthDomainError('Este nome de herói já está sendo usado por outro aventureiro.', 'NICK_EXISTS');
      }

      // Generate dummy email for Auth (using .com to avoid strict TLD validations)
      const sanitizeEmail = safeUsername.toLowerCase().replace(/[^a-z0-9_]/g, '');
      const dummyEmail = `${sanitizeEmail}@example.com`;

      // 2. Sign up via Supabase
      const { data, error } = await this.authService.signUpWithEmail(dummyEmail, this.password);
      
      if (error) {
        throw new AuthDomainError(error.message, error.status?.toString());
      } 
      
      if (data && data.session) {
        // 3. Force update the registered profile with the accurate typed username!
        const { error: updateError } = await this.supabase.client.from('profiles')
          .update({ username: safeUsername })
          .eq('id', data.session.user.id);
        
        if (!updateError) {
           await this.authService.refreshProfile();
        } else {
           console.error("Profile update failed:", updateError);
        }
        
        await this.router.navigate(['/anamnese']);
      } else {
        this.successMsg = 'Registro criado! Inicie sessão para continuar.';
      }
      
    } catch (err: any) {
      console.error("Register Error: ", err);
      if (err instanceof AuthDomainError) {
        this.errorMsg = err.message;
      } else {
        this.errorMsg = err.message || 'Erro ao registrar personagem. Tente novamente.';
      }
    } finally {
      this.isLoading = false;
    }
  }
}

