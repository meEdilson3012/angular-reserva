package com.deved.reserva.Model.DTo;

import com.deved.reserva.Model.Enum.Role;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String login;
    private Role role;
}
