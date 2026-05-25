package com.erpigrejas.backend.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TrocarSenhaRequest {

    @NotBlank(message = "Senha atual é obrigatória.")
    private String senhaAtual;

    @NotBlank(message = "Nova senha é obrigatória.")
    @Size(min = 6, message = "A nova senha deve ter pelo menos 6 caracteres.")
    private String novaSenha;
}
