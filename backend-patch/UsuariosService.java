package com.deved.reserva.Service;

import com.deved.reserva.Imp.TokenService;
import com.deved.reserva.Model.DTo.LoginDto;
import com.deved.reserva.Model.DTo.LoginResponse;
import com.deved.reserva.Model.DTo.RegistrarDto;
import com.deved.reserva.Model.Enum.Role;
import com.deved.reserva.Model.Usuarios;
import com.deved.reserva.Repository.Usuariorepository;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.net.PasswordAuthentication;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Service
public class UsuariosService {

    @Autowired
    private Usuariorepository usuariorepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private TokenService tokenService;


    public  Usuarios login(String login){
        return  usuariorepository.procurarByLogin(login);
    }


    public  LoginResponse login(LoginDto dados){
        var senha= new UsernamePasswordAuthenticationToken(dados.getLogin(),dados.getSenha());
        var usuario= this.authenticationManager.authenticate(senha);

        String token= tokenService.criarToken((Usuarios) usuario.getPrincipal());

        var u = (Usuarios) usuario.getPrincipal();
        return new LoginResponse(token, u.getLogin(), u.getFuncao());

    }

    public Usuarios criarUsuario(RegistrarDto dados){
        System.out.println("yaa1");
        if (dados.getRole().equals(Role.superadmin)){
            throw  new RuntimeException("naoo");
        }
        System.out.println("yaa2");

        Usuarios usuariosEncontrado=
                usuariorepository.procurarByLogin(dados.getLogin());
        System.out.println("yaa3");
        if (usuariosEncontrado != null){
            throw  new RuntimeException("sdd");
        }
        System.out.println("yaa");

        dados.setSenha(new BCryptPasswordEncoder().encode(dados.getSenha()));
        Usuarios usuarios= new Usuarios(dados);

        return  usuariorepository.save(usuarios);

    }

    public Usuarios promoverSuper(Long idAdmin){

        Optional<Usuarios> usuariosEncontrado=
                usuariorepository.findById(idAdmin);
        if (usuariosEncontrado.get() == null){
            throw  new RuntimeException("sdd");
        }

        usuariosEncontrado.get().setFuncao(Role.superadmin);

        return  usuariorepository.save(usuariosEncontrado.get());

    }

    public Usuarios criarSuper(RegistrarDto dados ){

        dados.setSenha(new BCryptPasswordEncoder().encode(dados.getSenha()));
        dados.setRole(Role.superadmin);
        Usuarios usuarios= new Usuarios(dados);

        return  usuariorepository.save(usuarios);

    }

}
