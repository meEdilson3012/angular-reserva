export type EstadoReserva = 'reservado' | 'proximo' | 'acontecendo' | 'terminado' | 'cancelado' | 'remarcado';
export type Role = 'admin' | 'superadmin' | 'funcionario';

export interface Servico { id?: number; nome: string; descricao: string; preco: number; duracao: number; }
export interface Cadeira { id?: number; numero: number; }
export interface Reserva {
  id: number; servicos: Servico; dataReserva: string;
  horaInicio?: string | null; horaFim?: string | null; estado: EstadoReserva; fmc_token?: string | null;
}
/** Corpo de POST /add-reserva e PUT /add-reserva/{id}: o backend procura o serviço pelo nome. */
export interface ReservaDto { servicos: { nome: string }; dataReserva: string; fmc_token?: string; }
/** Linha da tabela reservas_cadeiras: quem foi/está a ser atendido em que cadeira. */
export interface Atendimento { id: number; cadeiras: Cadeira; reservas: Reserva; }
export interface LoginResponse { token: string; login: string; role?: Role; }
/** Resposta pública (sem login) de GET /publico/painel. */
export interface Painel {
  cadeiras: { numero: number }[];
  atendimentos: { numero: number; reserva: number; servico: string }[];
  fila: { reserva: number; servico: string }[];
}

export const ESTADOS: EstadoReserva[] = ['reservado', 'proximo', 'acontecendo', 'terminado', 'cancelado', 'remarcado'];
export const ROTULO: Record<string, string> = {
  reservado: 'Reservado', proximo: 'Próximo', acontecendo: 'Em atendimento',
  terminado: 'Terminado', cancelado: 'Cancelado', remarcado: 'Remarcado'
};

export function hoje(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Quem está agora na cadeira: o atendimento mais recente com estado "acontecendo". */
export function ocupanteDe(ats: Atendimento[], numero: number): Atendimento | undefined {
  return ats.filter(a => a.cadeiras.numero === numero && a.reservas.estado === 'acontecendo')
            .sort((a, b) => b.id - a.id)[0];
}


export interface CadeiraReserva {
  id: number;
  cadeira: {
    id: number;
    numero: number;
  };
  reserva: {
    id: number;
    servico: string;
  };
}