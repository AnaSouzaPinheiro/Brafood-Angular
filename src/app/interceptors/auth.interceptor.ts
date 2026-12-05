import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';

/**
 * Anexa `Authorization: Bearer <token>` em toda requisição, quando existir
 * um usuário logado. Centraliza isso aqui em vez de cada service montar o
 * header manualmente — um lugar só pra manter e pra nunca esquecer numa
 * rota nova.
 *
 * Se a API responder 401 a uma requisição que levou o token, a sessão não
 * vale mais (venceu ou foi derrubada): o navegador esquece o login, para a
 * pessoa não ficar "logada" sem conseguir fazer nada nem abrir a tela de login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.getToken();

  if (!token) {
    return next(req);
  }

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  return next(authReq).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && auth.getToken() === token) {
        auth.encerrarSessaoLocal();
      }
      return throwError(() => err);
    }),
  );
};
