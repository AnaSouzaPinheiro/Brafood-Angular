import { Component, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { RecipeCard } from '../../recipe/recipe-card/recipe-card';
import { ReceitaService } from '../../services/receita/receita.service';
import { tituloDaPagina } from '../../utils/titulo.strategy';
import { RecipeCardSkeleton } from '../recipe-card-skeleton/recipe-card-skeleton';

/**
 * "Não encontrado": página 404 (rota curinga) e também o aviso das telas cujo
 * conteúdo não existe mais (receita apagada, perfil ou categoria inexistente).
 * O endereço digitado continua na barra, com uma explicação e caminhos para
 * seguir: busca, página inicial e algumas receitas.
 *
 * Marca a página como "noindex" para o Google não guardar endereços que não
 * existem como se fossem páginas de verdade.
 */
@Component({
  selector: 'bra-nao-encontrada',
  standalone: true,
  imports: [FormsModule, RouterModule, RecipeCard, RecipeCardSkeleton],
  templateUrl: './nao-encontrada.html',
  styleUrl: './nao-encontrada.scss',
})
export class NaoEncontrada implements OnInit, OnDestroy {
  @Input() titulo = 'Essa página saiu do forno… e sumiu';
  @Input() mensagem =
    'O endereço pode estar errado ou a página pode ter sido removida. Que tal procurar outra receita?';

  termo = '';
  /** Receitas mais salvas (formato da API, o mesmo que o card de receita usa) */
  sugestoes = signal<any[] | null>(null);

  constructor(
    private receitaService: ReceitaService,
    private router: Router,
    private meta: Meta,
    private title: Title,
  ) {}

  ngOnInit(): void {
    this.title.setTitle(tituloDaPagina('Página não encontrada'));
    this.meta.updateTag({ name: 'robots', content: 'noindex' });

    if (typeof window === 'undefined') return;
    this.receitaService.populares(4).subscribe({
      next: (receitas) => this.sugestoes.set(receitas),
      error: () => this.sugestoes.set([]),
    });
  }

  ngOnDestroy(): void {
    // As outras páginas voltam a poder ser indexadas
    this.meta.removeTag('name="robots"');
  }

  buscar() {
    const termo = this.termo.trim();
    if (termo) this.router.navigate(['/pesquisa', termo]);
  }
}
