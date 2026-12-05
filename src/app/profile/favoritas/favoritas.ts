import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { QuadroResumo, QuadroService } from '../../services/quadro/quadro.service';
import { ToastService } from '../../services/toast/toast.service';
import { MediaUrlPipe } from '../../shared/pipes/media-url.pipe';
import { Perfil } from '../perfil/perfil';
import { EditarQuadro } from '../editar-quadro/editar-quadro';

/** Área "Salvas": mosaicos com o quadro fixo Favoritos + quadros do usuário. */
@Component({
  selector: 'bra-favoritas',
  standalone: true,
  imports: [
    Perfil,
    RouterModule,
    CommonModule,
    MediaUrlPipe,
    EditarQuadro,
    CdkDropList,
    CdkDrag,
  ],
  templateUrl: './favoritas.html',
  styleUrl: './favoritas.scss',
})
export class Favoritas implements OnInit {
  carregando = true;
  favoritos = { total: 0, capas: [] as string[] };
  quadros: QuadroResumo[] = [];

  /** Janela de novo quadro aberta */
  criando = false;

  constructor(
    private quadroService: QuadroService,
    private toast: ToastService,
  ) {}

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    this.carregar();
  }

  carregar() {
    this.quadroService.listar().subscribe({
      next: (res) => {
        this.favoritos = res.favoritos;
        this.quadros = res.quadros;
        this.carregando = false;
      },
      error: () => (this.carregando = false),
    });
  }

  // ---- organizar (arrastar quadros) ----------------------------------------
  organizando = false;
  ordemEdicao: QuadroResumo[] = [];
  salvandoOrdem = false;

  organizar() {
    this.ordemEdicao = [...this.quadros];
    this.organizando = true;
    this.criando = false;
  }

  cancelarOrganizar() {
    this.organizando = false;
  }

  soltar(ev: CdkDragDrop<unknown>) {
    moveItemInArray(this.ordemEdicao, ev.previousIndex, ev.currentIndex);
  }

  salvarOrdem() {
    this.salvandoOrdem = true;
    this.quadroService.reordenarQuadros(this.ordemEdicao.map((q) => q.id)).subscribe({
      next: () => {
        this.quadros = this.ordemEdicao;
        this.organizando = false;
        this.salvandoOrdem = false;
        this.toast.show('Ordem salva', 'success');
      },
      error: () => {
        this.salvandoOrdem = false;
        this.toast.show('Não foi possível salvar a ordem', 'error');
      },
    });
  }

  /** Sempre 4 posições no mosaico (vazias viram blocos de cor). */
  mosaico(capas: string[]): (string | null)[] {
    return [0, 1, 2, 3].map((i) => capas[i] ?? null);
  }

  quadroCriado() {
    this.criando = false;
    this.toast.show('Quadro criado!', 'success');
    this.carregar();
  }
}
