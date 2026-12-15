package com.deved.reserva.Controller;

import com.deved.reserva.Model.Enum.EstadoReserva;
import com.deved.reserva.Model.ReservasCadeiras;
import com.deved.reserva.Service.ReservasCadeirasService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

/** Dados do ecrã público. Não expõe fmc_token nem dados de utilizadores. */
@RestController
@RequestMapping("/publico")
public class PainelPublicoController {

    @Autowired
    private ReservasCadeirasService service;

    @GetMapping("/painel")
    public Map<String, Object> painel() {
        var atuais = new LinkedHashMap<Object, Map<String, Object>>();
        service.getReservasCadeirasRepository().findAll().stream()
                .filter(a -> a.getReservas().getEstado() == EstadoReserva.acontecendo
                        && LocalDate.now().equals(a.getReservas().getDataReserva()))
                .sorted(Comparator.comparing(ReservasCadeiras::getId))
                .forEach(a -> atuais.put(a.getCadeiras().getNumero(), Map.<String, Object>of(
                        "numero", a.getCadeiras().getNumero(),
                        "reserva", a.getReservas().getId(),
                        "servico", a.getReservas().getServicos().getNome())));

        var fila = service.getReservasService().procurarPorData(LocalDate.now()).stream()
                .map(r -> Map.<String, Object>of("reserva", r.getId(), "servico", r.getServicos().getNome()))
                .toList();

        return Map.of(
                "cadeiras", service.getCadeirasService().listarTodos(),
                "atendimentos", atuais.values(),
                "fila", fila);
    }
}
