import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';

import { AuthService } from './auth.service';
import { visitanteGuard } from './visitante-guard';

describe('visitanteGuard', () => {
  const estado = {} as RouterStateSnapshot;

  function rota(data: Record<string, unknown> = {}): ActivatedRouteSnapshot {
    return { data } as unknown as ActivatedRouteSnapshot;
  }

  function rodar(data: Record<string, unknown> = {}) {
    return TestBed.runInInjectionContext(() => visitanteGuard(rota(data), estado));
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  afterEach(() => localStorage.clear());

  it('deixa quem não está logado abrir login, cadastro e recuperação', () => {
    expect(rodar()).toBeTrue();
  });

  it('manda quem está logado para a home por padrão', () => {
    TestBed.inject(AuthService).saveUserSession({ id: 1 } as any, 'tok');

    const resultado = rodar() as UrlTree;

    expect(resultado.toString()).toBe('/home');
  });

  it('usa o destino da rota (recuperar senha logado vai para o Editar perfil)', () => {
    TestBed.inject(AuthService).saveUserSession({ id: 1 } as any, 'tok');

    const resultado = rodar({ redirecionarLogado: '/perfil/editar' }) as UrlTree;

    expect(resultado.toString()).toBe('/perfil/editar');
  });
});
