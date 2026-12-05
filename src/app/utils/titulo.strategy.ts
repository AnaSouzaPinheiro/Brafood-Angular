import { Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export const NOME_SITE = 'BraFood';

/** "Pé de Moleque" → "Pé de Moleque | BraFood" */
export function tituloDaPagina(titulo?: string | null): string {
  return titulo ? `${titulo} | ${NOME_SITE}` : NOME_SITE;
}

/**
 * Título da aba a cada navegação, a partir do `title` da rota (app.routes.ts).
 * Rota sem título volta para "BraFood", então a aba nunca fica com o nome da
 * página anterior. Páginas com dados (receita, perfil, categoria, quadro)
 * trocam o título pelo nome específico depois de carregar.
 */
@Injectable({ providedIn: 'root' })
export class TituloStrategy extends TitleStrategy {
  constructor(private readonly title: Title) {
    super();
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.title.setTitle(tituloDaPagina(this.buildTitle(snapshot)));
  }
}
