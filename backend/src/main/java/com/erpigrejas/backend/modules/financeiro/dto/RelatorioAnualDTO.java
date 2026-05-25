package com.erpigrejas.backend.modules.financeiro.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RelatorioAnualDTO {

    private Integer ano;

    private BigDecimal totalAnualReceitas;
    private BigDecimal totalAnualDespesas;
    private BigDecimal saldoAnual;

    /** Resumo de cada mês do ano (apenas os que têm lançamentos). */
    private List<ResumoMensalDTO> meses;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResumoMensalDTO {
        private String competencia;  // YYYY-MM
        private String mesNome;      // ex: "Janeiro"
        private BigDecimal receitas;
        private BigDecimal despesas;
        private BigDecimal saldo;
    }
}
