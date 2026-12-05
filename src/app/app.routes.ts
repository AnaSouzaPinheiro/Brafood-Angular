import { Routes } from '@angular/router';
import { AuthGuard } from './services/auth/auth-guard';
import { alteracoesGuard } from './services/auth/alteracoes-guard';
import { AdminGuard } from './services/admin/admin-guard';
import { visitanteGuard } from './services/auth/visitante-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  {
    path: 'home',
    loadComponent: () => import('./home/home/home').then((m) => m.Home),
  },
  {
    path: 'cadastro',
    title: 'Cadastro',
    loadComponent: () =>
      import('./auth/cadastro/cadastro').then((m) => m.Cadastro),
    canActivate: [visitanteGuard],
  },
  {
    path: 'login',
    title: 'Entrar',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
    canActivate: [visitanteGuard],
  },
  {
    path: 'receita/:nome/:id',
    title: 'Receita',
    loadComponent: () => import('./recipe/recipe/recipe').then((m) => m.Recipe),
  },
  // Área do próprio usuário: sem id na URL (os dados vêm do login)
  {
    path: 'perfil/editar',
    title: 'Editar perfil',
    loadComponent: () =>
      import('./profile/editar-perfil/editar-perfil').then(
        (m) => m.EditarPerfil,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'perfil/receitas',
    title: 'Minhas receitas',
    loadComponent: () =>
      import('./profile/minhas-receitas/minhas-receitas').then(
        (m) => m.MinhasReceitas,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'perfil/favoritas',
    title: 'Receitas salvas',
    loadComponent: () =>
      import('./profile/favoritas/favoritas').then((m) => m.Favoritas),
    canActivate: [AuthGuard],
  },
  {
    // Um quadro de receitas salvas ("todas" = quadro fixo Favoritos)
    path: 'perfil/favoritas/:id',
    title: 'Quadro',
    loadComponent: () =>
      import('./profile/quadro/quadro').then((m) => m.Quadro),
    canActivate: [AuthGuard],
  },
  {
    // Quadro compartilhado por link (público, só leitura, sem login)
    path: 'quadro/:token',
    title: 'Quadro',
    loadComponent: () =>
      import('./profile/quadro-publico/quadro-publico').then(
        (m) => m.QuadroPublicoPage,
      ),
  },
  // Links antigos com id continuam funcionando
  { path: 'editar-perfil/:id', redirectTo: 'perfil/editar' },
  { path: 'minhas-receitas/:id', redirectTo: 'perfil/receitas' },
  { path: 'favoritas/:id', redirectTo: 'perfil/favoritas' },
  {
    // Perfil público pelo apelido. /chef/5 (link antigo) é redirecionado
    // para /chef/{apelido} pelo próprio componente.
    path: 'chef/:apelido',
    title: 'Perfil',
    loadComponent: () =>
      import('./profile/perfil-publico/perfil-publico').then(
        (m) => m.PerfilPublicoPage,
      ),
  },
  {
    path: 'editar-receita/:nome/:id',
    title: 'Editar receita',
    loadComponent: () =>
      import('./recipe/update-recipe/update-recipe').then(
        (m) => m.UpdateRecipe,
      ),
    canActivate: [AuthGuard],
    canDeactivate: [alteracoesGuard],
  },
  {
    path: 'adicionar-receita',
    title: 'Adicionar receita',
    loadComponent: () =>
      import('./recipe/add-recipe/add-recipe').then((m) => m.AddRecipe),
    canActivate: [AuthGuard],
    canDeactivate: [alteracoesGuard],
  },
  {
    path: 'adicionar-receita/hub',
    title: 'Adicionar receita',
    loadComponent: () =>
      import('./recipe/add-recipe-hub/add-recipe-hub').then(
        (m) => m.AddRecipeHub,
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'adicionar-receita/ai',
    title: 'Receita com IA',
    loadComponent: () =>
      import('./recipe/add-recipe-ai/add-recipe-ai').then((m) => m.AddRecipeAi),
    canActivate: [AuthGuard],
  },
  {
    path: 'categoria/:nome/:id',
    title: 'Categoria',
    loadComponent: () =>
      import('./category/categoria/categoria').then((m) => m.Categoria),
  },
  {
    path: 'pesquisa/:nome',
    title: 'Pesquisa',
    loadComponent: () => import('./shared/search/search').then((m) => m.Search),
  },
  {
    path: 'recuperar-senha',
    title: 'Recuperar senha',
    loadComponent: () =>
      import('./auth/recuperar-senha/recuperar-senha').then(
        (m) => m.RecuperarSenha,
      ),
    // Logado, a troca de senha é pelo "Editar perfil"
    canActivate: [visitanteGuard],
    data: { redirecionarLogado: '/perfil/editar' },
  },
  {
    path: 'resetar-senha/:token',
    title: 'Redefinir senha',
    loadComponent: () =>
      import('./auth/resetar-senha/resetar-senha').then((m) => m.ResetarSenha),
    canActivate: [visitanteGuard],
    data: { redirecionarLogado: '/perfil/editar' },
  },
  {
    path: 'termos',
    title: 'Termos de uso',
    loadComponent: () => 
      import('./pages/termos/termos').then((m) => m.Termos),
  },
  {
    path: 'privacidade',
    title: 'Política de privacidade',
    loadComponent: () =>
      import('./pages/privacidade/privacidade').then((m) => m.Privacidade),
  },
  {
    path: 'cookies',
    title: 'Política de cookies',
    loadComponent: () =>
      import('./pages/cookies/cookies').then((m) => m.Cookies),
  },
  {
    path: 'contato',
    title: 'Contato',
    loadComponent: () =>
      import('./pages/contact/contact').then((m) => m.Contact),
  },
  // Cada aba do painel tem a própria rota: recarregar a página mantém a aba
  { path: 'admin', pathMatch: 'full', redirectTo: 'admin/categorias' },
  {
    path: 'admin/:aba',
    title: 'Painel admin',
    loadComponent: () =>
      import('./admin/painel-admin/painel-admin').then((m) => m.PainelAdmin),
    canActivate: [AuthGuard, AdminGuard],
  },
  // Endereço que não existe: página "não encontrada" (sem redirecionar,
  // para a pessoa entender o que houve e o Google não indexar o endereço)
  {
    path: '**',
    title: 'Página não encontrada',
    loadComponent: () =>
      import('./shared/nao-encontrada/nao-encontrada').then((m) => m.NaoEncontrada),
  },
];
