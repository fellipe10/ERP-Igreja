package com.erpigrejas.backend.modules.financeiro.dto;

import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrcamentoDTO {
    private Long id;
    private String competencia;

    private Long categoriaId;
    private String categoriaNome;
    private TipoLancamento categoriaTipo;

    private BigDecimal valorPlanejado;
    /** Calculado em runtime — total confirmado para essa categoria/competência. */
    private BigDecimal valorRealizado;
    /** Percentual utilizado do orçamento (0–100+). */
    private Double percentualUtilizado;
}
