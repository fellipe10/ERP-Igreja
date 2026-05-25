package com.erpigrejas.backend.modules.membro.dto;

import com.erpigrejas.backend.modules.membro.entity.StatusMembro;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/**
 * DTO resumido usado na listagem paginada — retorna só o essencial
 * para não sobrecarregar a resposta com campos desnecessários.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MembroResumoDTO {
    private Long id;
    private String nome;
    private String celular;
    private String email;
    private LocalDate dataNascimento;
    private StatusMembro status;
    private String fotoUrl;
}
