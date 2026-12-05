import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export abstract class BaseService {
  /** Rotas antigas: um arquivo .php por rota (sendo migradas para api()) */
  protected readonly API =
    `${environment.apiUrl}/routes`;

  protected httpClient = inject(HttpClient);

  protected url(path: string): string {
    return `${this.API}/${path}`;
  }

  /** Rotas do roteador central (routes/api.php), ex.: api('quadros/3') */
  protected api(path: string): string {
    return `${environment.apiUrl}/${path}`;
  }
}
