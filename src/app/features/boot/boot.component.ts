import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-boot',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-black flex flex-col items-center justify-center p-4 font-mono">
      
      <!-- Initial Button State -->
      <div *ngIf="!isBooting && !isComplete" class="flex flex-col items-center animate-fade-in">
        <div class="w-16 h-16 border-4 border-primary-blue rounded-full border-t-transparent animate-spin mb-8 hidden"></div>
        <button (click)="startSystem()" 
          class="px-8 py-4 bg-transparent border border-primary-blue text-primary-blue text-lg tracking-widest rounded transition-all hover:bg-primary-blue/20 hover:shadow-[0_0_20px_rgba(0,195,255,0.5)] focus:outline-none">
          INICIAR SISTEMA.
        </button>
      </div>

      <!-- Boot Sequence Lines -->
      <div *ngIf="isBooting || isComplete" class="w-full max-w-lg text-left space-y-2">
        <p *ngFor="let msg of displayedMessages" class="text-primary-blue text-sm md:text-base animate-pulse-fast">
          > {{ msg }}
        </p>
        
        <p *ngIf="isComplete" class="text-primary-green text-sm md:text-base mt-4 font-bold animate-pulse">
          > SISTEMA ONLINE. REDIRECIONANDO...
        </p>
      </div>

    </div>
  `,
  styles: [`
    .animate-pulse-fast {
      animation: pulse-fast 0.5s ease-in-out infinite alternate;
    }
    @keyframes pulse-fast {
      0% { opacity: 0.8; text-shadow: 0 0 5px rgba(0, 195, 255, 0.5); }
      100% { opacity: 1; text-shadow: 0 0 10px rgba(0, 195, 255, 0.8); }
    }
    .animate-fade-in {
      animation: fadeIn 1s ease-out forwards;
    }
    @keyframes fadeIn {
      0% { opacity: 0; transform: translateY(10px); }
      100% { opacity: 1; transform: translateY(0); }
    }
  `]
})
export default class BootComponent implements OnInit {
  isBooting = false;
  isComplete = false;
  
  messages = [
    'VERIFICANDO SEGURANÇA...',
    'INICIALIZANDO NÚCLEO...',
    'CARREGANDO PROTOCOLOS...',
    'ATIVANDO MÓDULOS'
  ];
  
  displayedMessages: string[] = [];

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit() {
    // Check if device already booted before in this session to prevent annoyance
    const hasBooted = sessionStorage.getItem('system_booted');
    if (hasBooted) {
      this.routeToApp();
    }
  }

  async startSystem() {
    this.isBooting = true;
    
    for (let i = 0; i < this.messages.length; i++) {
        await this.delay(800);
        this.displayedMessages.push(this.messages[i]);
    }
    
    await this.delay(1000);
    this.isComplete = true;
    sessionStorage.setItem('system_booted', 'true');
    
    await this.delay(1000);
    this.routeToApp();
  }

  private routeToApp() {
    if (this.authService.currentUser) {
        this.router.navigate(['/hud']);
    } else {
        this.router.navigate(['/login']);
    }
  }

  private delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
