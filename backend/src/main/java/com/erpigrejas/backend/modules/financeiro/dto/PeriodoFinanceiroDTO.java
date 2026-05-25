package com.erpigrejas.backend.modules.financeiro.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PeriodoFinanceiroDTO {
    private String competencia;
    private Boolean fechado;
    private String fechadoPor;
    private LocalDateTime fechadoEm;
}
