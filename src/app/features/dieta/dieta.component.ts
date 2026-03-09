import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dieta',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h1 class="font-game text-3xl font-black text-primary-gold drop-shadow-glow-gold mb-6">DIÁRIO RPG</h1>
      <p class="text-text-secondary">Em construção abrindo missões de dieta...</p>
    </div>
  `
})
export default class DietaComponent {}
