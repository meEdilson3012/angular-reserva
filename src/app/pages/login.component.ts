import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth';
import { ApiService } from '../core/api.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
  <div class="login-fundo">
    <form class="login" (ngSubmit)="entrar()">
      <h1>{{ primeiro() ? 'Criar super admin' : 'Reservas' }}</h1>
      <p class="sub">{{ primeiro() ? 'Cria o primeiro utilizador com todas as permissões.' : 'Entre com a sua conta para gerir reservas e cadeiras.' }}</p>
      <label>Login<input name="login" [(ngModel)]="login" required autocomplete="username"></label>
      <label>Senha<input name="senha" type="password" [(ngModel)]="senha" required autocomplete="current-password"></label>
      @if (erro()) { <p class="erro">{{ erro() }}</p> }
      <button class="btn" type="submit" [disabled]="carregando() || !login || !senha">
        {{ carregando() ? 'Aguarde…' : (primeiro() ? 'Criar e entrar' : 'Entrar') }}
      </button>
      <button class="link" type="button" (click)="primeiro.set(!primeiro()); erro.set('')">
        {{ primeiro() ? 'Já tenho conta' : 'Primeiro acesso? Criar super admin' }}
      </button>
      <a class="link" routerLink="/painel">Ver painel de atendimento</a>
    </form>
  </div>`
})
export class LoginComponent {
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private router = inject(Router);
  login = ''; senha = '';
  primeiro = signal(false);
  erro = signal('');
  carregando = signal(false);

  entrar() {
    this.carregando.set(true); this.erro.set('');
    const falha = (e: { status: number }) => {
      this.erro.set(e.status === 0 ? 'Sem ligação ao servidor. Confirme que o Spring Boot está a correr.'
        : this.primeiro() ? 'Não foi possível criar o utilizador.' : 'Login ou senha incorretos.');
      this.carregando.set(false);
    };
    const entrarMesmo = () => this.auth.login(this.login, this.senha)
      .subscribe({ next: () => this.router.navigate(['/']), error: falha });
    if (this.primeiro()) this.api.criarSuper({ login: this.login, senha: this.senha }).subscribe({ next: entrarMesmo, error: falha });
    else entrarMesmo();
  }
}
