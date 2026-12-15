import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { EMPTY, catchError, exhaustMap, tap, timer } from 'rxjs';
import { ApiService } from '../core/api.service';
import { Painel } from '../core/models';
import { environment } from '../../environments/environment';

@Component({
  standalone: true,
  imports: [DatePipe],
  template: `
  <div class="painel">
    <section class="video">
      <iframe [src]="video" title="Vídeo do salão" allow="autoplay; encrypted-media; fullscreen"
              referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </section>

    <aside aria-live="polite">
      <h1>Em atendimento</h1>
  
      @for (c of dados().cadeiras; track c.numero) {
        <div class="cadeira" [class.nova]="novas().includes(c.numero)">

          @if (ocupante(c.numero); as o) {
            <b style="color: #31536e;">{{ senha(o.reserva) }}</b>
            <span style="color: #31536e;">Cadeira {{ c.numero }} · {{ o.servico }}</span>
          } @else {
            <b class="livre">Livre</b>
            <span style="color: #31536e;">Cadeira {{ c.numero }}</span>
          }
        </div>
      }
    </aside>

    <footer>
      <div class="salao">
        <strong>{{ salao.nome }}</strong>
        <span>{{ salao.horario }} · {{ salao.contacto }}</span>
      </div>
      <div>
        
      </div>
      <div class="hora">
        <b>{{ agora() | date:'HH:mm' }}</b>
        @if (semLigacao()) { <span role="status">Sem ligação. A tentar de novo…</span> }
      </div>
    </footer>
  </div>`,
  styles: `
  .painel { display: grid; grid-template: minmax(0, 1fr) auto / minmax(0, 1fr) clamp(220px, 24vw, 420px);
    height: 100vh; height: 100dvh; background: #fff; color: #26333f; }
  .video { background: #000; min-height: 0; }
  iframe { width: 100%; height: 100%; border: 0; display: block; }
  aside { grid-column: 2; grid-row: 1 / 3; background: #52708a; gap: .5rem; color: #fff; overflow-y: auto; text-align: center; padding: 1rem; }
  h1 { font-size: clamp(1.1rem, 1.8vw, 2rem); margin-bottom: .5rem; }
  .cadeira { margin-top: .5rem; display: flex; flex-direction: column; padding: .8rem .5rem; border-top: 1px solid #ffffff33; border-radius: 10px; }
  .cadeira b { font-size: clamp(2rem, 4.5vw, 5rem); line-height: 1.1; }
  .cadeira b.livre { opacity: .5; font-size: clamp(1.4rem, 2.5vw, 2.6rem); }
  .cadeira span { font-size: clamp(.9rem, 1.3vw, 1.4rem); }
  .nova { background: #fff; color: #31536e; animation: pisca 1s ease-in-out 6; }
  @keyframes pisca { 50% { background: #ffd66b; } }
  footer { display: flex; flex-wrap: wrap; gap: 1rem 2.5rem; align-items: center; padding: 1.25rem 1.5rem;
    background: #f0f3f6; font-size: clamp(.95rem, 1.4vw, 1.5rem); }
  footer div { display: flex; flex-direction: column; }
  .salao strong { font-size: 1.35em; }
  .hora { margin-left: auto; text-align: right; }
  .hora b { font-size: 1.8em; }
  @media (max-width: 700px) {
    .painel { display: flex; flex-direction: column; height: auto; min-height: 100vh; }
    .video { aspect-ratio: 16 / 9; }
    .hora { margin-left: 0; text-align: left; }
  }
  @media (prefers-reduced-motion: reduce) { .nova { animation: none; } }`
})
export class PainelComponent implements OnInit {
  private api = inject(ApiService);
  private destroy = inject(DestroyRef);
  salao = environment.salao;
  // O vídeo começa sem som porque os navegadores bloqueiam autoplay com som.
  video = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    `https://www.youtube.com/embed/${this.salao.youtubeId}?autoplay=1&mute=1&loop=1&playlist=${this.salao.youtubeId}&rel=0`);

  dados = signal<Painel>({ cadeiras: [], atendimentos: [], fila: [] });
  novas = signal<number[]>([]);
  agora = signal(new Date());
  semLigacao = signal(false);
  private anterior: Map<number, number> | null = null;

  ngOnInit() {
    timer(0, environment.painelSeg * 1000).pipe(
      tap(() => this.agora.set(new Date())),
      exhaustMap(() => this.api.painelPublico().pipe(catchError(() => { this.semLigacao.set(true); return EMPTY; }))),
      takeUntilDestroyed(this.destroy)
    ).subscribe(d => {
      console.log('Painel atualizado', d);
      const atual = new Map(d.atendimentos.map(a => [a.numero, a.reserva]));
      const mudou = [...atual].filter(([n, r]) => this.anterior && this.anterior.get(n) !== r).map(([n]) => n);
      if (mudou.length) {
        this.novas.set(mudou);
        setTimeout(() => this.novas.set([]), 8000);
      }
      this.anterior = atual;
      this.semLigacao.set(false);
      this.dados.set({ ...d, cadeiras: [...d.cadeiras].sort((a, b) => a.numero - b.numero) });
    });
  }

  ocupante(n: number) { return this.dados().atendimentos.find(a => a.numero === n); }
  senha(id: number) {console.log('senha', id); return String(id).padStart(3, '0'); }
  proximos() { return this.dados().fila.slice(0, 3).map(r => this.senha(r.reserva)).join(', '); }
}
