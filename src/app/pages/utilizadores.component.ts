import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AvisoService } from '../core/aviso';
import { Role } from '../core/models';

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
  <header class="topo"><h1>Utilizadores</h1></header>

  <section class="painel-form">
    <h2>Novo utilizador</h2>
    <div class="grid">
      <label>Login<input [(ngModel)]="novo.login" autocomplete="off"></label>
      <label>Senha<input type="password" [(ngModel)]="novo.senha" autocomplete="new-password"></label>
      <label>Função<select [(ngModel)]="novo.role">
        <option value="funcionario">Funcionário</option><option value="admin">Admin</option>
      </select></label>
    </div>
    <div class="acoes"><button class="btn" (click)="criar()" [disabled]="!novo.login || !novo.senha">Criar utilizador</button></div>
  </section>

  <section class="painel-form">
    <h2>Promover a super admin</h2>
    <p class="fraco">O backend identifica o utilizador pelo número (id) na base de dados.</p>
    <div class="grid"><label>Id do utilizador<input type="number" min="1" [(ngModel)]="idPromover"></label></div>
    <div class="acoes"><button class="btn sec" (click)="promover()" [disabled]="!idPromover">Promover</button></div>
  </section>`
})
export class UtilizadoresComponent {
  private api = inject(ApiService);
  private aviso = inject(AvisoService);
  novo: { login: string; senha: string; role: Role } = { login: '', senha: '', role: 'funcionario' };
  idPromover: number | null = null;

  criar() {
    this.api.criarUsuario(this.novo).subscribe(() => {
      this.aviso.ok(`Utilizador ${this.novo.login} criado.`);
      this.novo = { login: '', senha: '', role: 'funcionario' };
    });
  }
  promover() {
    if (this.idPromover) this.api.promoverSuper(this.idPromover).subscribe(() => { this.aviso.ok('Utilizador promovido a super admin.'); this.idPromover = null; });
  }
}
