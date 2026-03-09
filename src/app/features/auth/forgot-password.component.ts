import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-4">
      <div class="card-rpg w-full max-w-md text-center py-12 px-10">
        <h1 class="font-game text-2xl font-black text-primary-gold drop-shadow-glow-gold mb-2">RECUPERAR SENHA</h1>
        <p class="text-text-secondary text-sm mb-8">Um mensageiro levará um feitiço de recuperação para o seu email.</p>
        
        <form (ngSubmit)="resetPassword()" #form="ngForm" class="flex flex-col gap-4 text-left mb-6">
          <div class="form-group mb-0">
            <label class="form-label">Email Cadastrado</label>
            <input type="email" name="email" [(ngModel)]="email" required class="form-input" placeholder="seu@email.com">
          </div>

          <div *ngIf="errorMsg" class="alert alert-error text-red-500 text-sm font-semibold text-center mt-2">{{ errorMsg }}</div>
          <div *ngIf="successMsg" class="alert alert-success text-primary-green text-sm font-semibold text-center mt-2">{{ successMsg }}</div>

          <button type="submit" [disabled]="!form.valid || isLoading" class="btn-rpg btn-primary mt-4">
            {{ isLoading ? 'Enviando...' : 'Enviar Pergaminho' }}
          </button>
        </form>

        <p class="text-text-secondary text-sm mt-6">
          Lembrou a senha mágica? <a routerLink="/login" class="text-primary-blue hover:text-white transition-colors font-bold">Voltar</a>
        </p>
      </div>
    </div>
  `
})
export default class ForgotPasswordComponent {
  email = '';
  isLoading = false;
  errorMsg = '';
  successMsg = '';

  constructor(private authService: AuthService) {}

  async resetPassword() {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.errorMsg = '';
    this.successMsg = '';
    
    try {
      const { error } = await this.authService.resetPassword(this.email);
      if (error) {
        this.errorMsg = error.message;
      } else {
        this.successMsg = 'Feitiço enviado! Verifique sua caixa de entrada (e o spam).';
      }
    } catch (err: any) {
      this.errorMsg = err.message || 'Erro ao enviar recuperação.';
    } finally {
      this.isLoading = false;
    }
  }
}
