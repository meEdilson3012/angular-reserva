import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { Observable, catchError, map, of } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AvisoService } from '../core/aviso';
import { Servico } from '../core/models';

@Component({
  standalone: true,
  imports: [FormsModule, DecimalPipe],
  template: `
  <header class="topo"><h1>Serviços</h1><button class="btn" (click)="novo()">Novo serviço</button></header>

  <div class="filtros">
    <input placeholder="Nome exato" [(ngModel)]="filtro.nome" (keyup.enter)="carregar()">
    <label>Preço de<input type="number" min="0" [(ngModel)]="filtro.min"></label>
    <label>até<input type="number" min="0" [(ngModel)]="filtro.max"></label>
    <button class="btn sec" (click)="carregar()">Filtrar</button>
    <button class="link" (click)="limpar()">Limpar</button>
  </div>

  @if (form) {
    <section class="painel-form">
      <h2>{{ form.id ? 'Editar serviço' : 'Novo serviço' }}</h2>
      <div class="grid">
        <label>Nome<input [(ngModel)]="form.nome"></label>
        <label>Duração (min)<input type="number" min="1" [(ngModel)]="form.duracao"></label>
        <label>Preço<input type="number" min="0" [(ngModel)]="form.preco"></label>
        <label class="inteiro">Descrição<textarea rows="2" [(ngModel)]="form.descricao"></textarea></label>
      </div>
      <div class="acoes">
        <button class="btn" (click)="salvar()" [disabled]="!form.nome">Guardar serviço</button>
        <button class="btn sec" (click)="form = null">Cancelar</button>
      </div>
    </section>
  }

  <div class="tabela-wrap"><table>
    <thead><tr><th>Nome</th><th>Duração</th><th>Preço</th><th></th></tr></thead>
    <tbody>
      @for (s of lista(); track s.id) {
        <tr>
          <td><strong>{{ s.nome }}</strong><div class="fraco">{{ s.descricao }}</div></td>
          <td>{{ s.duracao }} min</td>
          <td>{{ s.preco | number:'1.0-2' }}</td>
          <td class="dir"><button class="link" (click)="editar(s)">Editar</button></td>
        </tr>
      } @empty { <tr><td colspan="4" class="vazio">Nenhum serviço encontrado. Crie o primeiro em “Novo serviço”.</td></tr> }
    </tbody>
  </table></div>`
})
export class ServicosComponent implements OnInit {
  private api = inject(ApiService);
  private aviso = inject(AvisoService);
  lista = signal<Servico[]>([]);
  filtro: { nome: string; min: number | null; max: number | null } = { nome: '', min: null, max: null };
  form: Servico | null = null;

  ngOnInit() { this.carregar(); }

  carregar() {
    const { nome, min, max } = this.filtro;
    let fonte: Observable<Servico[]>;
    if (nome) fonte = this.api.servicoPorNome(nome).pipe(map(s => [s]), catchError(() => of([] as Servico[])));
    else if (min !== null && max !== null) fonte = this.api.servicosPorPreco(min, max);
    else fonte = this.api.listarServicos();
    fonte.subscribe(l => this.lista.set(l.filter(s => (min === null || s.preco >= min) && (max === null || s.preco <= max))));
  }
  limpar() { this.filtro = { nome: '', min: null, max: null }; this.carregar(); }

  novo() { this.form = { nome: '', descricao: '', preco: 0, duracao: 30 }; }
  editar(s: Servico) { this.form = { ...s }; }
  salvar() {
    if (!this.form) return;
    const { id, ...dados } = this.form;
    (id ? this.api.editarServico(id, dados) : this.api.criarServico(dados))
      .subscribe(() => { this.aviso.ok('Serviço guardado.'); this.form = null; this.carregar(); });
  }
}
