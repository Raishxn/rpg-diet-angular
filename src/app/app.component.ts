import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  styles: []
})
export class AppComponent {
  title = 'RPGDietAngular';

  constructor(
    private translate: TranslateService,
    private themeService: ThemeService
  ) {
    this.translate.addLangs(['pt', 'en']);
    
    const storedLang = localStorage.getItem('rpg_diet_lang');
    if (storedLang && ['pt', 'en'].includes(storedLang)) {
      this.translate.use(storedLang);
    } else {
      const browserLang = this.translate.getBrowserLang();
      this.translate.use(browserLang?.match(/en|pt/) ? browserLang : 'pt');
    }
  }
}
