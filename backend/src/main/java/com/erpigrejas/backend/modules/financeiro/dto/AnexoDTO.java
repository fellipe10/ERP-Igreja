package com.erpigrejas.backend.modules.financeiro.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AnexoDTO {
    private Long id;
    private Long lancamentoId;
    private String nomeArquivo;
    private String contentType;
    private Long tamanho;
    private String uploadPor;
    private LocalDateTime uploadEm;
}
