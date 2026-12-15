import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { Observable, catchError, of } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AvisoService } from '../core/aviso';
import { ESTADOS, ROTULO, Reserva, Servico, hoje } from '../core/models';

interface FormReserva { id?: number; modo: 'nova' | 'editar' | 'remarcar'; servico: string; data: string; token: string; }

@Component({
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
  <header class="topo"><h1>Reservas</h1><button class="btn" (click)="nova()">Nova reserva</button></header>

  <div class="filtros">
    <label>Filtrar por
      <select [(ngModel)]="modo">
        <option value="todos">Todas</option><option value="data">Data</option>
        <option value="estado">Estado</option><option value="servico">Serviço</option>
      </select>
    </label>
    @switch (modo) {
      @case ('data') { <label>Data<input type="date" [(ngModel)]="valor.data"></label> }
      @case ('estado') {
        <label>Estado<select [(ngModel)]="valor.estado">
          @for (e of estados; track e) { <option [value]="e">{{ rotulo[e] }}</option> }
        </select></label>
      }
      @case ('servico') {
        <label>Serviço<select [(ngModel)]="valor.servico">
          <option value="">Escolher…</option>
          @for (s of servicos(); track s.id) { <option [value]="s.nome">{{ s.nome }}</option> }
        </select></label>
      }
    }
    <button class="btn sec" (click)="carregar()">Filtrar</button>
  </div>
  @if (modo === 'data') { <p class="fraco">O backend devolve apenas as reservas ainda no estado “Reservado” para a data escolhida.</p> }

  @if (form) {
    <section class="painel-form">
      <h2>{{ form.modo === 'nova' ? 'Nova reserva' : form.modo === 'editar' ? 'Editar reserva #' + form.id : 'Remarcar reserva #' + form.id }}</h2>
      <div class="grid">
        @if (form.modo !== 'remarcar') {
          <label>Serviço<select [(ngModel)]="form.servico">
            <option value="">Escolher…</option>
            @for (s of servicos(); track s.id) { <option [value]="s.nome">{{ s.nome }} ({{ s.duracao }} min)</option> }
          </select></label>
        }
        <label>{{ form.modo === 'remarcar' ? 'Nova data' : 'Data' }}<input type="date" [(ngModel)]="form.data"></label>
        @if (form.modo !== 'remarcar') {
          <label>Token de notificação (opcional)<input [(ngModel)]="form.token"></label>
        }
      </div>
      <div class="acoes">
        <button class="btn" (click)="salvar()" [disabled]="!form.data || (form.modo !== 'remarcar' && !form.servico)">Guardar</button>
        <button class="btn sec" (click)="form = null">Cancelar</button>
      </div>
    </section>
  }

  <div class="tabela-wrap"><table>
    <thead><tr><th>Nº</th><th>Data</th><th>Serviço</th><th>Estado</th><th></th></tr></thead>
    <tbody>
      @for (r of lista(); track r.id) {
        <tr>
          <td>#{{ r.id }}</td>
          <td>{{ r.dataReserva | date:'dd/MM/yyyy' }}</td>
          <td><strong>{{ r.servicos.nome }}</strong><div class="fraco">{{ r.servicos.duracao }} min</div></td>
          <td><span class="tag" [class]="r.estado">{{ rotulo[r.estado] }}</span></td>
          <td class="dir">
            <button class="link" (click)="editar(r)">Editar</button>
            @if (r.estado === 'reservado') { <button class="link" (click)="remarcar(r)">Remarcar</button> }
          </td>
        </tr>
      } @empty { <tr><td colspan="5" class="vazio">Nenhuma reserva com este filtro.</td></tr> }
    </tbody>
  </table></div>`
})
export class ReservasComponent implements OnInit {
  private api = inject(ApiService);
  private aviso = inject(AvisoService);
  rotulo = ROTULO;
  estados = ESTADOS;
  lista = signal<Reserva[]>([]);
  servicos = signal<Servico[]>([]);
  modo: 'todos' | 'data' | 'estado' | 'servico' = 'todos';
  valor = { data: hoje(), estado: 'reservado', servico: '' };
  form: FormReserva | null = null;

  ngOnInit() {
    this.api.listarServicos().subscribe(l => this.servicos.set(l));
    this.carregar();
  }

  carregar() {
    let f$: Observable<Reserva[]>;
    switch (this.modo) {
      case 'data': f$ = this.api.reservasPorData(this.valor.data); break;
      case 'estado': f$ = this.api.reservasPorEstado(this.valor.estado); break;
      case 'servico': f$ = this.valor.servico ? this.api.reservasPorServico(this.valor.servico).pipe(catchError(() => of([]))) : of([]); break;
      default: f$ = this.api.listarReservas();
    }
    f$.subscribe(l => this.lista.set([...l].sort((a, b) => b.id - a.id)));
  }

  nova() { this.form = { modo: 'nova', servico: '', data: hoje(), token: '' }; }
  editar(r: Reserva) { this.form = { modo: 'editar', id: r.id, servico: r.servicos.nome, data: r.dataReserva, token: r.fmc_token ?? '' }; }
  remarcar(r: Reserva) { this.form = { modo: 'remarcar', id: r.id, servico: r.servicos.nome, data: r.dataReserva, token: '' }; }

  salvar() {
    const f = this.form;
    if (!f) return;
    const dto = { servicos: { nome: f.servico }, dataReserva: f.data, fmc_token: f.token || undefined };
    const pedido = f.modo === 'nova' ? this.api.criarReserva(dto)
      : f.modo === 'editar' ? this.api.editarReserva(f.id!, dto)
      : this.api.remarcarReserva(f.id!, f.data);
    pedido.subscribe(() => { this.aviso.ok('Reserva guardada.'); this.form = null; this.carregar(); });
  }
}
