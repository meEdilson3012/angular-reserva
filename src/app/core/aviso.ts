import { HttpContextToken } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';

/** Pedidos marcados como silenciosos não mostram o aviso de erro global. */
export const SILENCIOSO = new HttpContextToken<boolean>(() => false);

@Injectable({ providedIn: 'root' })
export class AvisoService {
  msg = signal<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  private t: ReturnType<typeof setTimeout> | undefined;
  ok(texto: string) { this.mostrar('ok', texto); }
  erro(texto: string) { this.mostrar('erro', texto); }
  fechar() { this.msg.set(null); }
  private mostrar(tipo: 'ok' | 'erro', texto: string) {
    clearTimeout(this.t);
    this.msg.set({ tipo, texto });
    this.t = setTimeout(() => this.msg.set(null), 6000);
  }
}
