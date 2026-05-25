package com.erpigrejas.backend.modules.auth.dto;

import com.erpigrejas.backend.modules.auth.entity.Perfil;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UsuarioResponseDTO {
    private Long id;
    private String nome;
    private String email;
    private Perfil perfil;
    private Boolean ativo;
    private LocalDateTime createdAt;
}
