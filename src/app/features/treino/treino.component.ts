import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-treino',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-6">
      <h1 class="font-game text-3xl font-black text-primary-gold drop-shadow-glow-gold mb-6">ARENA DE TREINAMENTO</h1>
      <p class="text-text-secondary">Em construção preparando sua espada...</p>
    </div>
  `
})
export default class TreinoComponent {}
