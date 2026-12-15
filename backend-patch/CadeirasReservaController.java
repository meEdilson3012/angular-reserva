package com.deved.reserva.Controller;


import com.deved.reserva.Model.DTo.ResercaDto;
import com.deved.reserva.Service.ReservasCadeirasService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/reserva-cadeiras")
public class CadeirasReservaController {

    @Autowired
    private ReservasCadeirasService reservasCadeirasService;

    @GetMapping("/chamar/{numerocadeiras}")
    public ResponseEntity<?> procurar(@PathVariable Integer numerocadeiras){
        reservasCadeirasService.chamar(numerocadeiras);
        return  ResponseEntity
                .ok()
                .build();

    }

    @GetMapping("/listar-cadeiras")
    public ResponseEntity<?> listarCadeiras(){
        var body= reservasCadeirasService.getCadeirasService().listarTodos();
        return  ResponseEntity
                .ok(body);

    }
    @GetMapping("/listar-reservas")
    public ResponseEntity<?> listarReservas(){
        var body= reservasCadeirasService.getReservasService().listarTodos();
        return  ResponseEntity
                .ok(body);

    }

    @GetMapping("/listar-atendimentos")
    public ResponseEntity<?> listarAtendimentos(){
        var body= reservasCadeirasService.getReservasCadeirasRepository().findAll();
        return  ResponseEntity
                .ok(body);

    }

    @GetMapping("/procurar-reserva-por-data/{data}")
    public ResponseEntity<?> procurar(@PathVariable LocalDate data){
        var body= reservasCadeirasService.getReservasService().procurarPorData(data);
        return  ResponseEntity
                .ok(body);

    }

    @GetMapping("/procurar-reserva-por-estado/{estado}")
    public ResponseEntity<?> procurar(@PathVariable String estado){
        var body= reservasCadeirasService.getReservasService().procurarPorEstado(estado);
        return  ResponseEntity
                .ok(body);

    }

    @GetMapping("/procurar-reserva-por-servico/{servico}")
    public ResponseEntity<?> procurarServico(@PathVariable String servico){
        var body= reservasCadeirasService.getReservasService().procurarPorServico(servico);
        return  ResponseEntity
                .ok(body);

    }

    @GetMapping("/procurar-cadeiras-por-numero/{numero}")
    public ResponseEntity<?> procurarCadeiras(@PathVariable Integer numero){
        var body= reservasCadeirasService.getCadeirasService().buscarPorNumero(numero);
        return  ResponseEntity
                .ok(body);

    }



    @PostMapping("/add-cadeiras/{numerocadeiras}")
    public  ResponseEntity<?> adicionarCadeiras(@PathVariable Integer numerocadeiras){

       var body= reservasCadeirasService
                .getCadeirasService()
                .criar(numerocadeiras);

       return  ResponseEntity
               .status(HttpStatus.CREATED)
               .body(body);


    }

    @PostMapping("/add-reserva")
    public  ResponseEntity<?> adicionarReserva(@RequestBody ResercaDto dados){

        var body= reservasCadeirasService
                .getReservasService()
                .criar(dados);

        return  ResponseEntity
                .status(HttpStatus.CREATED)
                .body(body);
    }


    @PutMapping("/edit-reserva/{idreserva}/{novaData}")
    public  ResponseEntity<?> editarReserva(@PathVariable Long idreserva,@PathVariable LocalDate novaData){

        var body= reservasCadeirasService
                .getReservasService()
                .remarcar(idreserva,novaData);

        return  ResponseEntity
                .status(HttpStatus.OK)
                .body(body);


    }

    @PutMapping("/add-reserva/{idreserva}")
    public  ResponseEntity<?> editarReserva(@PathVariable Long idreserva,@RequestBody ResercaDto dados){

        var body= reservasCadeirasService
                .getReservasService()
                .editar(idreserva,dados);

        return  ResponseEntity
                .status(HttpStatus.OK)
                .body(body);


    }

    @PutMapping("/edit-cadeira/{idCadeira}/{numero}")
    public  ResponseEntity<?> editarReserva(@PathVariable Long idCadeira,@PathVariable Integer numero){

        var body= reservasCadeirasService
                .getCadeirasService()
                .atualizar(idCadeira,numero);

        return  ResponseEntity
                .status(HttpStatus.OK)
                .body(body);


    }


}
