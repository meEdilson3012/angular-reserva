import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { Subject, catchError, forkJoin, interval, of, startWith, switchMap, merge } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AvisoService } from '../core/aviso';
import { Atendimento, Reserva, hoje, ocupanteDe } from '../core/models';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [DatePipe],
  template: `
  <header class="topo">
    <h1>nnnnAtendimento</h1>
    <span class="fraco">Atualizado às {{ atualizado() | date:'HH:mm:ss' }}</span>
  </header>

  @if (semPatch()) {
    <p class="erro">Falta o endpoint <code>/reserva-cadeiras/listar-atendimentos</code> no backend: sem ele não é possível saber quem está em cada cadeira. Veja o patch no README.</p>
  }

  <div class="contagem">
    <div><b>{{ emAtendimento() }}</b> em atendimento</div>
    <div><b>{{ fila().length }}</b> na fila de hoje</div>
    <div><b>{{ livres() }}</b> cadeiras livres</div>
    <div><b>{{ terminadasHoje() }}</b> terminadas hoje</div>
  </div>

  <div class="cadeiras">
  <p><b>Edilson</b> cadeiras</p>
    @for (c of cadeiras(); track c.numero) {
      <article class="cadeira" [class]="ocupante(c.numero) ? 'OCUPADA' : 'LIVRE'">
        <header><h3>Cadeira {{ c.numero }}</h3></header>
        @if (ocupante(c.numero); as o) {
          <p class="cliente">Reserva #{{ o.reservas.id }}</p>
          <p class="fraco">{{ o.reservas.servicos.nome }} · {{ o.reservas.servicos.duracao }} min previstos</p>
          <button class="btn" (click)="chamar(c.numero)">{{ fila().length ? 'Terminar e chamar próximo' : 'Terminar atendimento' }}</button>
        } @else {
          <p class="fraco">Livre</p>
          <button class="btn sec" [disabled]="!fila().length" (click)="chamar(c.numero)">Chamar próximo</button>
        }
      </article>
    } @empty { <p class="vazio">Ainda não há cadeiras. Adicione-as em Cadeiras.</p> }
  </div>

  <h2>Fila de hoje</h2>
  <div class="tabela-wrap"><table>
    <thead><tr><th>Posição</th><th>Reserva</th><th>Serviço</th><th>Duração</th></tr></thead>
    <tbody>
      @for (r of fila(); track r.id; let i = $index) {
        <tr><td>{{ i + 1 }}</td><td>#{{ r.id }}</td><td><strong>{{ r.servicos.nome }}</strong></td><td>{{ r.servicos.duracao }} min</td></tr>
      } @empty { <tr><td colspan="4" class="vazio">Ninguém à espera hoje.</td></tr> }
    </tbody>
  </table></div>`
})
export class AtendimentoComponent implements OnInit {
  private api = inject(ApiService);
  private aviso = inject(AvisoService);
  private destroy = inject(DestroyRef);
  private recarregar$ = new Subject<void>();

  cadeiras = signal<{ numero: number }[]>([]);
  atendimentos = signal<Atendimento[]>([]);
  fila = signal<Reserva[]>([]);
  semPatch = signal(false);
  atualizado = signal(new Date());

  emAtendimento = computed(() => this.cadeiras().filter(c => ocupanteDe(this.atendimentos(), c.numero)).length);
  livres = computed(() => this.cadeiras().length - this.emAtendimento());
  terminadasHoje = computed(() => this.atendimentos().filter(a => a.reservas.estado === 'terminado' && a.reservas.dataReserva === hoje()).length);

  ngOnInit() {
    merge(interval(environment.atualizarPainelSeg * 1000), this.recarregar$).pipe(
      startWith(0),
      switchMap(() => forkJoin({
        cadeiras: this.api.listarCadeiras(),
        atend: this.api.listarAtendimentos().pipe(catchError(() => { this.semPatch.set(true); return of([] as Atendimento[]); })),
        fila: this.api.reservasPorData(hoje())     // só reservas ainda no estado "reservado", por ordem de chegada
      })),
      takeUntilDestroyed(this.destroy)
    ).subscribe(({ cadeiras, atend, fila }) => {
      this.cadeiras.set([...cadeiras].sort((a, b) => a.numero - b.numero));
      this.atendimentos.set(atend);
      this.fila.set(fila);
      this.atualizado.set(new Date());
    });
  }

  ocupante(n: number) { return ocupanteDe(this.atendimentos(), n); }
  chamar(n: number) {
    this.api.chamar(n).subscribe(() => { this.aviso.ok(`Cadeira ${n} atualizada.`); this.recarregar$.next(); });
  }
}
