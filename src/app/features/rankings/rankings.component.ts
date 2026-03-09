import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rankings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h1 class="font-game text-3xl font-black text-primary-gold drop-shadow-glow-gold mb-6">HALL DA FAMA</h1>
      <p class="text-text-secondary">Em construção calculando poder de luta...</p>
    </div>
  `
})
export default class RankingsComponent {}
