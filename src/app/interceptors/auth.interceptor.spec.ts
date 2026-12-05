import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { AuthService } from '../services/auth/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    backend.verify();
    localStorage.clear();
  });

  it('manda o token quando há sessão', () => {
    auth.saveUserSession({ id: 1 } as any, 'tok');

    http.get('/api/quadros').subscribe();
    const req = backend.expectOne('/api/quadros');

    expect(req.request.headers.get('Authorization')).toBe('Bearer tok');
    req.flush({});
  });

  it('esquece a sessão quando a API diz que o token não vale mais (401)', () => {
    auth.saveUserSession({ id: 1 } as any, 'tok');

    http.get('/api/quadros').subscribe({ error: () => {} });
    backend.expectOne('/api/quadros').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.isLoggedIn()).toBeFalse();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('não mexe na sessão em outros erros (ex.: 404)', () => {
    auth.saveUserSession({ id: 1 } as any, 'tok');

    http.get('/api/quadros/9').subscribe({ error: () => {} });
    backend.expectOne('/api/quadros/9').flush({}, { status: 404, statusText: 'Not Found' });

    expect(auth.isLoggedIn()).toBeTrue();
  });
});
