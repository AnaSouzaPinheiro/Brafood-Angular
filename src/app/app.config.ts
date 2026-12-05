import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { PreloadAllModules, provideRouter, TitleStrategy, withPreloading } from '@angular/router';

import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { TituloStrategy } from './utils/titulo.strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Depois que a primeira página abre, baixa as outras em segundo plano:
    // os cliques seguintes não esperam o download da página.
    provideRouter(routes, withPreloading(PreloadAllModules)),
    // Título da aba a cada navegação (title das rotas em app.routes.ts)
    { provide: TitleStrategy, useClass: TituloStrategy },
    provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])) 
  ]
};
