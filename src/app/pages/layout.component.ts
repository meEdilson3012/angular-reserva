import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth';
import { AvisoService } from '../core/aviso';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
  <div class="shell">
    <aside class="side">
      <div class="marca">Reservas</div>
      <nav>
        <a routerLink="/atendimento" routerLinkActive="ativo">Atendimento</a>
        @if (auth.gestor()) {
        <a routerLink="/reservas" routerLinkActive="ativo">Reservas</a>
        <a routerLink="/servicos" routerLinkActive="ativo">Serviços</a>
        <a routerLink="/cadeiras" routerLinkActive="ativo">Cadeiras</a>
        <a routerLink="/utilizadores" routerLinkActive="ativo">Utilizadores</a>
        }
        <a routerLink="/painel" target="_blank">Painel público</a>
      </nav>
      <div class="usuario">
        <span>{{ auth.usuario() }}</span>
        <button class="link" (click)="auth.logout()">Sair</button>
      </div>
    </aside>
    <main class="main">
      @if (aviso.msg(); as m) {
        <div class="aviso" [class.erro-aviso]="m.tipo === 'erro'" role="status">
          <span>{{ m.texto }}</span><button class="link" (click)="aviso.fechar()">Fechar</button>
        </div>
      }
      <router-outlet />
    </main>
  </div>`
})
export class LayoutComponent { auth = inject(AuthService); aviso = inject(AvisoService); }
