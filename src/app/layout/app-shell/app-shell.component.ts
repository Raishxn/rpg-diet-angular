import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { MobileNavComponent } from '../mobile-nav/mobile-nav.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, MobileNavComponent],
  template: `
    <div class="app-layout grid md:grid-cols-[220px_1fr] min-h-screen">
      <!-- Desktop Sidebar -->
      <app-sidebar></app-sidebar>
      
      <!-- Main Content Area -->
      <main class="main-content p-4 md:p-6 lg:p-8 overflow-y-auto max-h-screen pb-24 md:pb-8 w-full">
        <router-outlet></router-outlet>
      </main>

      <!-- Mobile Bottom Navigation -->
      <app-mobile-nav></app-mobile-nav>
    </div>
  `,
  styles: [`
    /* Desktop layout grid is handled by Tailwind classes on the wrapper */
  `]
})
export class AppShellComponent {}
