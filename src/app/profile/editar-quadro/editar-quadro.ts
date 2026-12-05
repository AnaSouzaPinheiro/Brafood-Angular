import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable, forkJoin, of, switchMap } from 'rxjs';
import { map } from 'rxjs/operators';
import { QuadroService } from '../../services/quadro/quadro.service';
import { ToastService } from '../../services/toast/toast.service';
import { SeletorReceitas } from '../seletor-receitas/seletor-receitas';

export interface QuadroEditado {
  id: number;
  nome: string;
  descricao: string | null;
  publico: boolean;
  token: string | null;
}

/**
 * Janela de quadro: nome, descrição e visibilidade.
 * Com [idQuadro] edita o quadro; sem ele, cria um novo (e permite já
 * escolher receitas salvas para entrar nele).
 * No celular abre como painel que sobe da parte de baixo da tela.
 */
@Component({
  selector: 'bra-editar-quadro',
  standalone: true,
  imports: [CommonModule, FormsModule, SeletorReceitas],
  templateUrl: './editar-quadro.html',
  styleUrl: './editar-quadro.scss',
})
export class EditarQuadro implements OnInit {
  /** Quadro a editar. Sem id, a janela cria um quadro novo. */
  @Input() idQuadro: number | null = null;
  @Input() nome = '';
  @Input() descricao: string | null = null;
  @Input() publico = false;
  @Input() token: string | null = null;
  @Output() salvo = new EventEmitter<QuadroEditado>();
  @Output() fechar = new EventEmitter<void>();

  nomeEdit = '';
  descricaoEdit = '';
  publicoEdit = false;
  salvando = false;

  /** Só na criação: receitas salvas que já entram no quadro novo */
  idsEscolhidos: number[] = [];
  seletorAberto = false;

  constructor(
    private quadroService: QuadroService,
    private toast: ToastService,
  ) {}

  get criando(): boolean {
    return this.idQuadro === null;
  }

  ngOnInit(): void {
    this.nomeEdit = this.nome;
    this.descricaoEdit = this.descricao ?? '';
    this.publicoEdit = this.publico;
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    // Com o seletor de receitas aberto, o Esc fecha só ele
    if (this.seletorAberto) return;
    this.fechar.emit();
  }

  salvar() {
    const nome = this.nomeEdit.trim();
    if (!nome || this.salvando) return;
    const descricao = this.descricaoEdit.trim() || null;
    this.salvando = true;

    const operacao$ = this.criando
      ? this.criar(nome, descricao)
      : this.editar(this.idQuadro!, nome, descricao);

    operacao$.subscribe({
      next: (resultado) => {
        this.salvando = false;
        this.salvo.emit(resultado);
      },
      error: (err) => {
        this.salvando = false;
        const padrao = this.criando ? 'Erro ao criar quadro' : 'Erro ao salvar';
        this.toast.show(err?.error?.error ?? padrao, 'error');
      },
    });
  }

  /** Cria o quadro (já com as receitas escolhidas) e, se pedido, deixa público. */
  private criar(nome: string, descricao: string | null): Observable<QuadroEditado> {
    return this.quadroService.criar(nome, descricao, this.idsEscolhidos).pipe(
      switchMap((res) => {
        const id = res.id!;
        const vis$: Observable<{ token?: string } | null> = this.publicoEdit
          ? this.quadroService.definirPublico(id, true)
          : of(null);
        return vis$.pipe(
          map((vis) => ({ id, nome, descricao, publico: this.publicoEdit, token: vis?.token ?? null })),
        );
      }),
    );
  }

  private editar(id: number, nome: string, descricao: string | null): Observable<QuadroEditado> {
    const textoMudou = nome !== this.nome || descricao !== this.descricao;
    const visibilidadeMudou = this.publicoEdit !== this.publico;

    const texto$: Observable<unknown> = textoMudou
      ? this.quadroService.editar(id, nome, descricao)
      : of(null);
    const visibilidade$: Observable<{ token?: string } | null> = visibilidadeMudou
      ? this.quadroService.definirPublico(id, this.publicoEdit)
      : of(null);

    return forkJoin([texto$, visibilidade$]).pipe(
      map(([, vis]) => ({
        id,
        nome,
        descricao,
        publico: this.publicoEdit,
        token: vis?.token ?? this.token,
      })),
    );
  }
}
