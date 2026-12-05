import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // ROTAS DINÂMICAS
  {
    path: 'receita/:nome/:id',
    renderMode: RenderMode.Server,
  },
  {
    path: 'perfil/**',
    renderMode: RenderMode.Client,
  },
  {
    path: 'chef/:apelido',
    renderMode: RenderMode.Client,
  },
  {
    path: 'quadro/:token',
    renderMode: RenderMode.Client,
  },
  {
    path: 'editar-receita/:nome/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'categoria/:nome/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'pesquisa/:nome',
    renderMode: RenderMode.Client,
  },
  // Telas de acesso: só no navegador. Pré-renderizadas, mostravam a tela
  // inteira antes do app checar a sessão (quem está logado via o login
  // piscar antes de ir para a home). No navegador, o visitanteGuard decide
  // antes de qualquer coisa aparecer.
  {
    path: 'login',
    renderMode: RenderMode.Client,
  },
  {
    path: 'cadastro',
    renderMode: RenderMode.Client,
  },
  {
    path: 'recuperar-senha',
    renderMode: RenderMode.Client,
  },
  {
    path: 'resetar-senha/:token',
    renderMode: RenderMode.Client,
  },

  // ROTAS FIXAS
  {
    path: '',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'home',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'termos',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'privacidade',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'cookies',
    renderMode: RenderMode.Prerender,
  },

  // fallback
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
