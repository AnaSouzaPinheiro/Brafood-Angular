import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';

import { NaoEncontrada } from './nao-encontrada';

describe('NaoEncontrada', () => {
  let backend: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NaoEncontrada],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    backend = TestBed.inject(HttpTestingController);
  });

  function criar() {
    const fixture = TestBed.createComponent(NaoEncontrada);
    fixture.detectChanges();
    return fixture;
  }

  it('pede para o Google não indexar e tira o pedido ao sair da página', () => {
    const meta = TestBed.inject(Meta);
    const fixture = criar();
    backend.expectOne((r) => r.url.includes('receitas/populares')).flush([]);

    expect(meta.getTag('name="robots"')?.content).toBe('noindex');

    fixture.destroy();
    expect(meta.getTag('name="robots"')).toBeNull();
  });

  it('usa o título "Página não encontrada"', () => {
    criar();
    backend.expectOne((r) => r.url.includes('receitas/populares')).flush([]);

    expect(TestBed.inject(Title).getTitle()).toBe('Página não encontrada | BraFood');
  });

  it('mostra as receitas mais salvas como sugestão', () => {
    const fixture = criar();
    backend
      .expectOne((r) => r.url.includes('receitas/populares?limite=4'))
      .flush([{ id: 1, titulo: 'Quentão', imagem1: 'x.jpg', categoria: 'Bebidas', qtd_fav: 3, resumo: '' }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('bra-recipe-card').length).toBe(1);
  });

  it('a busca leva para a página de pesquisa', () => {
    const fixture = criar();
    backend.expectOne((r) => r.url.includes('receitas/populares')).flush([]);
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    fixture.componentInstance.termo = '  bolo ';
    fixture.componentInstance.buscar();

    expect(router.navigate).toHaveBeenCalledWith(['/pesquisa', 'bolo']);
  });
});
