import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { SupabaseService } from '../../core/services/supabase.service';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hud',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  template: `
    <div class="hud-container animate-fade-in max-w-4xl mx-auto">
      
      <!-- Loading State -->
      <div *ngIf="isLoading" class="text-center py-20 animate-pulse">
        <h2 class="font-game text-xl text-primary-gold p-4">{{ 'HUD.LOADING' | translate }}</h2>
      </div>

      <ng-container *ngIf="!isLoading && perfil">
        <!-- HEADER ROW: LEVEL & XP -->
        <div class="card-rpg mb-6 relative overflow-hidden">
          <div class="absolute top-0 right-0 w-32 h-32 bg-primary-gold opacity-5 rounded-bl-full blur-2xl"></div>
          
          <div class="flex items-center justify-between gap-4 mb-4">
            <div class="flex items-center gap-4">
              <div class="level-badge w-14 h-14 rounded-full bg-bg-secondary border-2 border-primary-gold flex items-center justify-center shadow-glow-gold relative">
                <span class="font-game text-2xl font-black text-primary-gold">{{ perfil.level }}</span>
                <div class="absolute -bottom-2 bg-primary-gold text-[#0d0d1a] text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider">{{ 'HUD.LEVEL' | translate }}</div>
              </div>
              <div>
                <h1 class="font-game text-xl font-bold tracking-wide text-text-primary capitalize">{{ userProfile?.username || 'Herói' }}</h1>
                <p class="text-xs text-text-secondary">{{ 'HUD.CLASS' | translate }}: {{ 'HUD.WARRIOR' | translate }} <span class="mx-1">•</span> {{ 'HUD.RANKED' | translate }}: Prata II</p>
              </div>
            </div>
          </div>

          <!-- XP BAR -->
          <div class="xp-container mb-2">
            <div class="flex justify-between text-xs font-bold font-game tracking-widest text-text-secondary mb-2">
              <span>{{ 'HUD.EXPERIENCE' | translate }}</span>
              <span class="text-primary-purple">{{ perfil.xp_total }} / {{ getXpParaProximoNivel() }} XP</span>
            </div>
            <div class="h-3 w-full bg-bg-secondary rounded-full overflow-hidden border border-border-glass">
              <div class="h-full bg-gradient-to-r from-primary-purple to-primary-blue transition-all duration-1000 ease-out shadow-glow-blue relative" 
                   [style.width.%]="getXpPercentage()">
                <div class="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <!-- LEFT COLUMN: ATRIBUTOS -->
          <div class="card-rpg">
            <h2 class="card-header-rpg text-primary-blue flex items-center gap-2">
              <span>⚔️</span> {{ 'HUD.BASE_ATTRIBUTES' | translate }}
            </h2>
            
            <div class="space-y-4 mt-4" *ngIf="atributos">
              <div class="attr-row">
                <div class="flex justify-between text-xs font-bold mb-1 text-text-primary">
                  <span>{{ 'HUD.STR' | translate }}</span>
                  <span class="text-primary-red">{{ atributos.forca }}</span>
                </div>
                <div class="h-2 w-full bg-bg-primary rounded-full overflow-hidden">
                  <div class="h-full bg-primary-red transition-all" [style.width.%]="(atributos.forca / 100) * 100"></div>
                </div>
              </div>

              <div class="attr-row">
                <div class="flex justify-between text-xs font-bold mb-1 text-text-primary">
                  <span>{{ 'HUD.DEX' | translate }}</span>
                  <span class="text-primary-green">{{ atributos.destreza }}</span>
                </div>
                <div class="h-2 w-full bg-bg-primary rounded-full overflow-hidden">
                  <div class="h-full bg-primary-green transition-all" [style.width.%]="(atributos.destreza / 100) * 100"></div>
                </div>
              </div>

              <div class="attr-row">
                <div class="flex justify-between text-xs font-bold mb-1 text-text-primary">
                  <span>{{ 'HUD.VIT' | translate }}</span>
                  <span class="text-primary-blue">{{ atributos.resistencia }}</span>
                </div>
                <div class="h-2 w-full bg-bg-primary rounded-full overflow-hidden">
                  <div class="h-full bg-primary-blue transition-all" [style.width.%]="(atributos.resistencia / 100) * 100"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- RIGHT COLUMN: MACROS DO DIA -->
          <div class="card-rpg">
            <h2 class="card-header-rpg text-primary-gold flex items-center gap-2">
              <span>🍖</span> {{ 'HUD.NUTRITION' | translate }}
            </h2>
            
            <div class="flex flex-col gap-4" *ngIf="resumoAnamnese">
              <div class="text-center p-4 bg-bg-primary/50 rounded-xl border border-border-glass">
                <p class="text-xs text-text-secondary uppercase tracking-widest font-bold mb-1">{{ 'HUD.CALORIES' | translate }}</p>
                <div class="font-game text-2xl font-black text-text-primary">
                  0 <span class="text-sm text-text-muted">/ {{ resumoAnamnese.meta_calorica_diaria }}</span>
                </div>
              </div>

              <div class="grid grid-cols-3 gap-2">
                <div class="text-center p-2 rounded-lg bg-red-900/10 border border-red-900/20">
                  <p class="text-[10px] text-primary-red font-bold uppercase mb-1">{{ 'HUD.PROT' | translate }}</p>
                  <p class="text-sm font-bold text-text-primary">0/{{ resumoAnamnese.proteina_g }}g</p>
                </div>
                <div class="text-center p-2 rounded-lg bg-yellow-900/10 border border-yellow-900/20">
                  <p class="text-[10px] text-primary-gold font-bold uppercase mb-1">{{ 'HUD.CARB' | translate }}</p>
                  <p class="text-sm font-bold text-text-primary">0/{{ resumoAnamnese.carboidratos_g }}g</p>
                </div>
                <div class="text-center p-2 rounded-lg bg-orange-900/10 border border-orange-900/20">
                  <p class="text-[10px] text-primary-orange font-bold uppercase mb-1">{{ 'HUD.FAT' | translate }}</p>
                  <p class="text-sm font-bold text-text-primary">0/{{ resumoAnamnese.gordura_g }}g</p>
                </div>
              </div>

            </div>
            
            <div *ngIf="!resumoAnamnese" class="text-center py-4 text-text-muted text-sm border border-dashed border-border-glass rounded-xl h-[166px] flex items-center justify-center">
              {{ 'HUD.NO_DIET' | translate }}
            </div>

          </div>
        </div>
      </ng-container>
    </div>
  `
})
export default class HudComponent implements OnInit {
  isLoading = true;
  userProfile: any = null;
  perfil: any = null;
  atributos: any = null;
  resumoAnamnese: any = null;

  constructor(
    private authService: AuthService,
    private supabase: SupabaseService,
    private router: Router
  ) {}

  async ngOnInit() {
    try {
      this.userProfile = this.authService.currentProfile;
      const user = this.authService.currentUser;
      
      if (!user) {
        this.router.navigate(['/login']);
        return;
      }

      const cachedResumo = localStorage.getItem('rpg_diet_resumo');
      if (cachedResumo) {
        this.resumoAnamnese = JSON.parse(cachedResumo);
      }

      const [perfilRes, attrRes] = await Promise.all([
        this.supabase.client.from('perfil_rpg').select('*').eq('user_id', user.id).single(),
        this.supabase.client.from('atributos_rpg').select('*').eq('user_id', user.id).single()
      ]);

      if (perfilRes.data) this.perfil = perfilRes.data;
      if (attrRes.data) this.atributos = attrRes.data;

    } catch (error) {
      console.error('Error loading HUD:', error);
    } finally {
      this.isLoading = false;
    }
  }

  getXpParaProximoNivel(): number {
    if (!this.perfil) return 100;
    return this.perfil.level * 1000;
  }

  getXpPercentage(): number {
    if (!this.perfil) return 0;
    const required = this.getXpParaProximoNivel();
    return Math.min((this.perfil.xp_total / required) * 100, 100);
  }
}
