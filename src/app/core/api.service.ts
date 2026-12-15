import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { SILENCIOSO } from './aviso';
import { Atendimento, Cadeira, Painel, LoginResponse, Reserva, ReservaDto, Role, Servico, CadeiraReserva } from './models';

const RC = '/reserva-cadeiras';

/** Um método por endpoint do Spring Boot. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private u = (p: string) => `${environment.apiUrl}${p}`;
  private quieto = new HttpContext().set(SILENCIOSO, true);
  private texto = { responseType: 'text' as const };   // o backend devolve String simples em várias rotas

  // ---- Utilizadores ----
  login(d: { login: string; senha: string }) { return this.http.post<LoginResponse>(this.u('/usuario/login'), d); }
  criarUsuario(d: { login: string; senha: string; role: Role }) { return this.http.post<unknown>(this.u('/usuario/criar-usuario'), d); }
  promoverSuper(id: number) { return this.http.post<unknown>(this.u(`/usuario/promover-super-admin/${id}`), {}); }
  criarSuper(d: { login: string; senha: string }) { return this.http.post<unknown>(this.u('/super/criar'), d); }

  // ---- Painel público ----
  painelPublico() { return this.http.get<Painel>(this.u('/reserva-cadeiras/painel'), { context: this.quieto }); }

  // ---- Serviços ----
  listarServicos() { return this.http.get<Servico[]>(this.u('/servico/listar-servicos')); }
  servicoPorNome(nome: string) { return this.http.get<Servico>(this.u(`/servico/procurar-servico-pelo-nome/${encodeURIComponent(nome)}`), { context: this.quieto }); }
  servicosPorPreco(min: number, max: number) { return this.http.get<Servico[]>(this.u(`/servico/procurar-servico-pelo-range/${min}/${max}`)); }
  criarServico(s: Omit<Servico, 'id'>) { return this.http.post<Servico>(this.u('/servico/add-servico'), s); }
  editarServico(id: number, s: Omit<Servico, 'id'>) { return this.http.put<Servico>(this.u(`/servico/add-servico/${id}`), s); }

  // ---- Cadeiras ----
  listarCadeiras() { return this.http.get<{ numero: number }[]>(this.u(`${RC}/listar-cadeiras`)); }
  cadeiraPorNumero(n: number) { return this.http.get<Cadeira>(this.u(`${RC}/procurar-cadeiras-por-numero/${n}`), { context: this.quieto }); }
  criarCadeira(n: number) { return this.http.post<number>(this.u(`${RC}/add-cadeiras/${n}`), {}); }
  editarCadeira(id: number, n: number) { return this.http.put<Cadeira>(this.u(`${RC}/edit-cadeira/${id}/${n}`), {}); }
  /** Termina quem está na cadeira e chama o próximo da fila de hoje. */
  chamar(numero: number) { return this.http.get<void>(this.u(`${RC}/chamar/${numero}`)); }

  // ---- Reservas ----
  listarReservas() { return this.http.get<Reserva[]>(this.u(`${RC}/listar-reservas`)); }
  reservasPorData(data: string) { return this.http.get<Reserva[]>(this.u(`${RC}/procurar-reserva-por-data/${data}`)); }
  reservasPorEstado(estado: string) { return this.http.get<Reserva[]>(this.u(`${RC}/procurar-reserva-por-estado/${estado}`)); }
  reservasPorServico(nome: string) { return this.http.get<Reserva[]>(this.u(`${RC}/procurar-reserva-por-servico/${encodeURIComponent(nome)}`), { context: this.quieto }); }
  criarReserva(d: ReservaDto) { return this.http.post(this.u(`${RC}/add-reserva`), d, this.texto); }
  editarReserva(id: number, d: ReservaDto) { return this.http.put(this.u(`${RC}/add-reserva/${id}`), d, this.texto); }
  remarcarReserva(id: number, novaData: string) { return this.http.put(this.u(`${RC}/edit-reserva/${id}/${novaData}`), {}, this.texto); }

  // ---- Atendimentos por cadeira (precisa do patch do backend, ver README) ----
  listarAtendimentos() { return this.http.get<Atendimento[]>(this.u(`${RC}/listar-atendimentos`), { context: this.quieto }); }



}
