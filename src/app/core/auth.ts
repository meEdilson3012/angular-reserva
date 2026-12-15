import { Injectable, inject, signal } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { AvisoService, SILENCIOSO } from './aviso';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);
  usuario = signal<string | null>(localStorage.getItem('login'));

  /** Só admin e superadmin veem a gestão; sem role conhecido, fica só o atendimento. */
  gestor() {
    const r = localStorage.getItem('role');
    return r === 'admin' || r === 'superadmin';
  }

  get token() { return localStorage.getItem('token'); }

  /** O JWT do backend expira em 2 h; no token expirado o filtro do Spring dá erro 500, por isso verificamos aqui. */
  tokenExpirado(): boolean {
    const t = this.token;
    if (!t) return true;
    try {
      const p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return !p.exp || p.exp * 1000 < Date.now();
    } catch { return true; }
  }
  autenticado() { return !!this.token && !this.tokenExpirado(); }

  login(login: string, senha: string) {
    return this.api.login({ login, senha }).pipe(tap(r => {
      localStorage.setItem('token', r.token);
      localStorage.setItem('login', r.login);
      localStorage.setItem('role', r.role ?? '');
      this.usuario.set(r.login);
    }));
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('login');
    localStorage.removeItem('role');
    this.usuario.set(null);
    this.router.navigate(['/login']);
  }
}

const SEM_AVISO = ['/usuario/login', '/super/criar'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const aviso = inject(AvisoService);
  const publico = SEM_AVISO.some(p => req.url.endsWith(p)) || req.url.includes('/publico/');

  if (!publico && auth.token && auth.tokenExpirado()) {
    auth.logout();
    return throwError(() => new HttpErrorResponse({ status: 401, url: req.url }));
  }
  const r = auth.token && !publico ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.token}` } }) : req;

  return next(r).pipe(catchError((e: HttpErrorResponse) => {
    if (e.status === 401 && !publico) auth.logout();
    else if (!publico && !req.context.get(SILENCIOSO)) {
      aviso.erro(e.status === 0 ? 'Sem ligação ao servidor. Confirme que o Spring Boot está a correr.'
        : e.status === 403 ? 'Sem permissão para esta ação.'
        : 'O servidor recusou o pedido. Confira os dados (serviço inexistente, nome repetido, fila vazia…).');
    }
    return throwError(() => e);
  }));
};

export const authGuard: CanActivateFn = () =>
  inject(AuthService).autenticado() || inject(Router).createUrlTree(['/login']);

export const gestorGuard: CanActivateFn = () =>
  inject(AuthService).gestor() || inject(Router).createUrlTree(['/atendimento']);
