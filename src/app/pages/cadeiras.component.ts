import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Observable, catchError, map, of } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AvisoService } from '../core/aviso';
import { Atendimento, ESTADOS, ROTULO, ocupanteDe } from '../core/models';

@Component({
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
  <header class="topo"><h1>Cadeiras</h1><button class="btn" (click)="nova()">Nova cadeira</button></header>

  <div class="filtros">
    <label>Número<input type="number" min="1" [(ngModel)]="filtroNumero" (keyup.enter)="carregar()"></label>
    <button class="btn sec" (click)="carregar()">Filtrar</button>
    <button class="link" (click)="filtroNumero = null; carregar()">Limpar</button>
  </div>

  @if (form) {
    <section class="painel-form">
      <h2>{{ form.id ? 'Editar cadeira' : 'Nova cadeira' }}</h2>
      <div class="grid"><label>Número<input type="number" min="1" [(ngModel)]="form.novo"></label></div>
      <div class="acoes">
        <button class="btn" (click)="salvar()" [disabled]="!form.novo">Guardar cadeira</button>
        <button class="btn sec" (click)="form = null">Cancelar</button>
      </div>
    </section>
  }

  <div class="tabela-wrap"><table>
    <thead><tr><th>Cadeira</th><th>Agora</th><th></th></tr></thead>
    <tbody>
      @for (c of lista(); track c.numero) {
        <tr [class.sel]="sel() === c.numero">
          <td><strong>Cadeira {{ c.numero }}</strong></td>
          <td>
            @if (ocupante(c.numero); as o) { <span class="tag acontecendo">Reserva #{{ o.reservas.id }} · {{ o.reservas.servicos.nome }}</span> }
            @else { <span class="tag terminado">Livre</span> }
          </td>
          <td class="dir">
            <button class="link" (click)="verAtendimentos(c.numero)">Ver atendimentos</button>
            <button class="link" (click)="editar(c.numero)">Editar</button>
          </td>
        </tr>
      } @empty { <tr><td colspan="3" class="vazio">Nenhuma cadeira encontrada. Adicione uma em “Nova cadeira”.</td></tr> }
    </tbody>
  </table></div>

  @if (sel() !== null) {
    <section class="painel-form">
      <header class="topo"><h2>Atendimentos na cadeira {{ sel() }}</h2><button class="link" (click)="sel.set(null)">Fechar</button></header>
      @if (semPatch()) {
        <p class="erro">Este endpoint ainda não existe no backend. Aplique o patch descrito no README (rota <code>/reserva-cadeiras/listar-atendimentos</code>).</p>
      } @else {
        <div class="filtros">
          <label>Data<input type="date" [(ngModel)]="fData"></label>
          <label>Estado<select [(ngModel)]="fEstado">
            <option value="">Todos</option>
            @for (e of estados; track e) { <option [value]="e">{{ rotulo[e] }}</option> }
          </select></label>
          <button class="link" (click)="fData = ''; fEstado = ''">Limpar</button>
        </div>
        <p class="resumo">{{ visiveis().length }} atendimentos</p>
        <div class="tabela-wrap"><table>
          <thead><tr><th>Reserva</th><th>Data</th><th>Serviço</th><th>Estado</th></tr></thead>
          <tbody>
            @for (a of visiveis(); track a.id) {
              <tr>
                <td>#{{ a.reservas.id }}</td><td>{{ a.reservas.dataReserva | date:'dd/MM/yyyy' }}</td>
                <td>{{ a.reservas.servicos.nome }}</td>
                <td><span class="tag" [class]="a.reservas.estado">{{ rotulo[a.reservas.estado] }}</span></td>
              </tr>
            } @empty { <tr><td colspan="4" class="vazio">Sem atendimentos para este filtro.</td></tr> }
          </tbody>
        </table></div>
      }
    </section>
  }`
})
export class CadeirasComponent implements OnInit {
  private api = inject(ApiService);
  private aviso = inject(AvisoService);
  rotulo = ROTULO;
  estados = ESTADOS;
  lista = signal<{ numero: number }[]>([]);
  atendimentos = signal<Atendimento[]>([]);
  semPatch = signal(false);
  sel = signal<number | null>(null);
  filtroNumero: number | null = null;
  form: { id?: number; novo: number | null } | null = null;
  fData = '';
  fEstado = '';

  ngOnInit() { this.carregar(); }

  carregar() {
    const f$: Observable<{ numero: number }[]> = this.filtroNumero
      ? this.api.cadeiraPorNumero(this.filtroNumero).pipe(map(c => [{ numero: c.numero }]), catchError(() => of([])))
      : this.api.listarCadeiras();
    f$.subscribe(l => this.lista.set([...l].sort((a, b) => a.numero - b.numero)));
    this.api.listarAtendimentos().subscribe({
      next: a => { this.atendimentos.set(a); this.semPatch.set(false); },
      error: () => this.semPatch.set(true)
    });
  }

  ocupante(n: number) { return ocupanteDe(this.atendimentos(), n); }
  verAtendimentos(n: number) { this.sel.set(n); }
  visiveis() {
    return this.atendimentos()
      .filter(a => a.cadeiras.numero === this.sel())
      .filter(a => !this.fData || a.reservas.dataReserva === this.fData)
      .filter(a => !this.fEstado || a.reservas.estado === this.fEstado)
      .sort((a, b) => b.id - a.id);
  }

  nova() { this.form = { novo: null }; }
  /** A listagem só traz o número; o id vem de procurar-cadeiras-por-numero. */
  editar(n: number) { this.api.cadeiraPorNumero(n).subscribe(c => this.form = { id: c.id, novo: c.numero }); }
  salvar() {
    const f = this.form;
    if (!f?.novo) return;
    const pedido: Observable<unknown> = f.id ? this.api.editarCadeira(f.id, f.novo) : this.api.criarCadeira(f.novo);
    pedido
      .subscribe(() => { this.aviso.ok('Cadeira guardada.'); this.form = null; this.carregar(); });
  }
}
