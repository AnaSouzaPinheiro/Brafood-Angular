import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Telas só para quem NÃO está logado: login, cadastro, recuperar e redefinir
 * senha. Quem já tem sessão é mandado para outro lugar: para trocar e-mail ou
 * senha estando logado, o caminho é o "Editar perfil".
 *
 * O destino vem de `data.redirecionarLogado` na rota (padrão: /home).
 */
export const visitanteGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return true;

  const destino = (route.data?.['redirecionarLogado'] as string | undefined) ?? '/home';
  return router.parseUrl(destino);
};
