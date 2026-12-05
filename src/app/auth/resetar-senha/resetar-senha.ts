import { Component } from '@angular/core';
import { BraAlert } from '../../shared/alert/alert';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InputAcesso } from '../input-acesso/input-acesso';
import { CustomButton } from '../../shared/custom-button/custom-button';
import { AuthService } from '../../services/auth/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'bra-resetar-senha',
  standalone: true,
  imports: [FormsModule, RouterModule, InputAcesso, CustomButton, CommonModule, BraAlert],
  templateUrl: './resetar-senha.html',
  styleUrl: './resetar-senha.scss',
})
export class ResetarSenha {
  senha = '';
  confirmarSenha = '';
  mensagem = '';
  sucesso = false;
  redefinindo = false;
  token = '';

  /** Situação do link: a tela só mostra o formulário se ele ainda valer */
  link: 'verificando' | 'valido' | 'invalido' = 'verificando';
  motivoLinkInvalido = '';

  constructor(
    private route: ActivatedRoute,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.token = this.route.snapshot.params['token'] ?? '';
    if (typeof window === 'undefined') return; // no servidor (SSR) só a casca

    // Link usado, vencido ou inventado: a API responde 404 com mensagem genérica
    this.auth.verificarLinkRedefinicao(this.token).subscribe({
      next: () => (this.link = 'valido'),
      error: (err) => this.invalidarLink(err),
    });
  }

  private invalidarLink(err: any) {
    this.link = 'invalido';
    this.motivoLinkInvalido =
      err?.status === 429
        ? (err.error?.mensagem ?? 'Muitas tentativas. Tente de novo em alguns minutos.')
        : 'Este link de redefinição é inválido ou expirou. Peça um novo.';
  }

  pedirNovoLink() {
    this.router.navigate(['/recuperar-senha']);
  }

  voltar() {
    this.router.navigate(['/login']);
  }

  resetar() {
    if (this.redefinindo || this.sucesso) return;
    this.mensagem = '';
    this.sucesso = false;

    if (!this.senha || !this.confirmarSenha) {
      this.mensagem = 'Preencha todos os campos.';
      return;
    }

    if (this.senha !== this.confirmarSenha) {
      this.mensagem = 'As senhas não coincidem.';
      return;
    }

    if (!this.validarSenhaFront()) {
      this.mensagem = 'A senha não atende aos requisitos abaixo dos campos.';
      return;
    }

    this.redefinindo = true;
    this.auth
      .resetarSenha(this.token, this.senha, this.confirmarSenha)
      .subscribe({
        next: (res) => {
          this.redefinindo = false;
          this.sucesso = true;
          this.mensagem = res.mensagem || 'Senha redefinida com sucesso!';
          setTimeout(() => this.router.navigate(['/login']), 2000);
        },
        error: (err) => {
          this.redefinindo = false;
          // 404: o link deixou de valer (usado em outra aba ou venceu)
          if (err?.status === 404) {
            this.invalidarLink(err);
            return;
          }
          this.mensagem =
            err?.error?.mensagem ?? 'Não foi possível conectar ao servidor. Tente de novo.';
        },
      });
  }

  mudarCorErro(indice: number, cor: string) {
    const li = document.getElementById('r' + indice);
    if (li) {
      li.style.color = cor;
    }
  }

  validarSenhaFront() {
    const regras = [
      this.senha.length >= 8,
      /[0-9]/.test(this.senha),
      /[a-z]/.test(this.senha),
      /[A-Z]/.test(this.senha),
      /[!@#$.?&()+-]/.test(this.senha),
    ];

    regras.forEach((valido, i) => {
      this.mudarCorErro(i, valido ? 'green' : 'red');
    });

    // Retorna true se todas regras estiverem ok
    return regras.every((r) => r);
  }
}
