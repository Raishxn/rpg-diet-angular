import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { ApiService, AnamneseData, CalculoResumo } from '../../core/services/api.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-anamnese',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="anamnese-container min-h-screen flex justify-center items-start p-4 pt-8 md:p-10">
      <div class="card-rpg w-full max-w-lg p-6 md:p-10 text-center">
        <h1 class="font-game text-2xl font-bold text-primary-gold drop-shadow-glow-gold mb-2">Criação de Personagem</h1>
        <p class="text-text-secondary text-sm mb-8">Para calcular seus atributos iniciais, precisamos dos seus dados vitais.</p>

        <form (ngSubmit)="salvarAnamnese()" #form="ngForm" class="flex flex-col gap-4 text-left">
          
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Sexo</label>
              <select name="sexo" [(ngModel)]="dados.sexo" required class="form-select">
                <option value="M">Masculino</option>
                <option value="F">Feminino</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Idade</label>
              <input type="number" name="idade" [(ngModel)]="dados.idade" required min="10" max="100" class="form-input" placeholder="Anos">
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Peso (kg)</label>
              <input type="number" name="peso" [(ngModel)]="dados.peso" required min="30" max="300" step="0.1" class="form-input" placeholder="Ex: 80.5">
            </div>
            <div class="form-group">
              <label class="form-label">Altura (cm)</label>
              <input type="number" name="altura_cm" [(ngModel)]="dados.altura_cm" required min="100" max="250" class="form-input" placeholder="Ex: 175">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Nível de Atividade</label>
            <select name="nivel_atividade" [(ngModel)]="dados.nivel_atividade" required class="form-select">
              <option value="sedentario">Sedentário (Pouco ou nenhum exercício)</option>
              <option value="leve">Leve (Exercício 1-3 dias/semana)</option>
              <option value="moderado">Moderado (Exercício 3-5 dias/semana)</option>
              <option value="ativo">Ativo (Exercício 6-7 dias/semana)</option>
              <option value="muito_ativo">Muito Ativo (Exercício pesado/diário)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Objetivo (Déficit/Superávit Calórico)</label>
            <select name="deficit_calorico" [(ngModel)]="dados.deficit_calorico" required class="form-select">
              <option [value]="500">Cutting Agressivo (-500 kcal)</option>
              <option [value]="300">Cutting Leve (-300 kcal)</option>
              <option [value]="0">Manutenção (0 kcal)</option>
              <option [value]="-300">Bulking Leve (+300 kcal)</option>
              <option [value]="-500">Bulking Agressivo (+500 kcal)</option>
            </select>
            <small class="text-text-muted text-xs mt-1 block">Valores positivos reduzem calorias. Valores negativos aumentam.</small>
          </div>

          <div *ngIf="errorMsg" class="alert alert-error mt-4 text-red-500 text-sm font-semibold">{{ errorMsg }}</div>

          <button type="submit" [disabled]="!form.valid || isLoading" class="btn-rpg btn-primary mt-6">
            {{ isLoading ? 'Processando...' : 'Despertar' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .grid-2 { @apply grid grid-cols-1 md:grid-cols-2 gap-4; }
  `]
})
export default class AnamneseComponent {
  dados: AnamneseData = {
    sexo: 'M',
    idade: null as any,
    peso: null as any,
    altura_cm: null as any,
    nivel_atividade: 'sedentario',
    deficit_calorico: 0
  };

  isLoading = false;
  errorMsg = '';

  constructor(
    private supabaseService: SupabaseService,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  async salvarAnamnese() {
    if (this.isLoading) return;
    this.isLoading = true;
    this.errorMsg = '';

    const user = this.authService.currentUser;
    if (!user) {
      this.errorMsg = 'Usuário não autenticado.';
      this.isLoading = false;
      return;
    }

    try {
      // 1. Calculate stats using Vercel Serverless Function
      const resumo: CalculoResumo = await firstValueFrom(this.apiService.calcularResumo(this.dados));

      // 2. Save Anamnese to Supabase
      const { error: anamneseError } = await this.supabaseService.client
        .from('anamnese')
        .insert({
          user_id: user.id,
          ...this.dados
        });

      if (anamneseError) throw anamneseError;

      // 3. Initialize RPG Profile
      // For a new user, base stats could come from the summary (e.g. higher STR if weight is higher, etc.)
      // But we will stick to 0 initial values for now.
      const { error: rpgError } = await this.supabaseService.client
        .from('perfil_rpg')
        .insert({ user_id: user.id, xp_total: 0, level: 1 });
      
      if (rpgError) throw rpgError;

      const { error: attrError } = await this.supabaseService.client
        .from('atributos_rpg')
        .insert({ 
          user_id: user.id,
          forca: 1, destreza: 1, defesa: 1, resistencia: 1, velocidade: 1 
        });

      if (attrError) throw attrError;

      // 4. Save initial stats to HUD Cache (optional, could just fetch on HUD)
      localStorage.setItem('rpg_diet_resumo', JSON.stringify(resumo));

      // 5. Navigate to HUD
      this.router.navigate(['/hud']);

    } catch (err: any) {
      console.error(err);
      this.errorMsg = err.message || 'Erro ao salvar os dados ou calcular status. Tente novamente.';
    } finally {
      this.isLoading = false;
    }
  }
}
