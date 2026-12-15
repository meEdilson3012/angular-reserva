package com.deved.reserva.Service;

import com.deved.reserva.Model.Cadeiras;
import com.deved.reserva.Model.Enum.EstadoReserva;
import com.deved.reserva.Model.Reservas;
import com.deved.reserva.Model.ReservasCadeiras;
import com.deved.reserva.Repository.ReservasCadeirasRepository;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@Data
public class ReservasCadeirasService {

    @Autowired
    private  ReservasService reservasService;

    @Autowired
    private  CadeirasService cadeirasService;

    @Autowired
    private ReservasCadeirasRepository reservasCadeirasRepository;

    @Autowired
    private  NotificacaoService notificacaoService;

    public com.deved.reserva.Model.ReservasCadeiras adicionarNaFila(Reservas reservas, Cadeiras cadeiras){

        com.deved.reserva.Model.ReservasCadeiras reservasCadeiras
                = new com.deved.reserva.Model.ReservasCadeiras();
        reservasCadeiras.setCadeiras(cadeiras);
        reservasCadeiras.setReservas(reservas);

       ReservasCadeiras reservasCadeiras1= reservasCadeirasRepository.save(reservasCadeiras);

       reservasService.MudarEstado(reservas.getId(),EstadoReserva.acontecendo);
       return  reservasCadeiras;
    }

    public  void chamar(Integer numeroCadeira){
        Cadeiras cadeiras= cadeirasService.buscarPorNumero(numeroCadeira);

        // 1) terminar quem esta na cadeira (mesmo que a fila ja esteja vazia).
        //    Usa MudarEstado para gravar o estado na tabela de reservas.
        for (ReservasCadeiras atual : pegarDoDiaAcontecendo(numeroCadeira)) {
            reservasService.MudarEstado(atual.getReservas().getId(), EstadoReserva.terminado);
        }

        // 2) chamar o proximo da fila de hoje, se houver
        List<Reservas> fila= reservasDoDia();
        if (fila.isEmpty()) {
            return;
        }
        Reservas proximo= fila.getFirst();
        adicionarNaFila(proximo,cadeiras);
        // notificacaoService.enviarNotificacao(proximo.getFmc_token(),"Hora de Marcação","Já esta na hora!");
    }

    private  List<ReservasCadeiras> pegarDoDia(Integer numero){
        return  reservasCadeirasRepository.reservasDoDiaCadeira(LocalDate.now(),numero);
    }

    private  List<ReservasCadeiras> pegarDoDiaAcontecendo(Integer numero){
        return  reservasCadeirasRepository.reservasDoDiaCadeiraAcontecendo(LocalDate.now(),numero);
    }
    private  List<Reservas> reservasDoDia(){
        return  reservasService.procurarPorData(LocalDate.now());
    }


}
