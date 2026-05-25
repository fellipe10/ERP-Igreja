package com.erpigrejas.backend.modules.financeiro.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RelatorioMensalDTO {
    
    private String competencia;           // YYYY-MM
    
    private BigDecimal totalReceitas;
    private BigDecimal totalDespesas;
    private BigDecimal saldo;             // receitas - despesas do mês
    private BigDecimal saldoAcumulado;    // saldo histórico até hoje
    
    /** Receitas agrupadas por categoria. */
    private List<ItemCategoriaDTO> receitasPorCategoria;

    /** Despesas agrupadas por categoria. */
    private List<ItemCategoriaDTO> despesasPorCategoria;

    /** Despesas agrupadas por centro de custo. */
    private List<ItemCategoriaDTO> despesasPorCentroCusto;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemCategoriaDTO {
        private String categoria;
        private BigDecimal total;
    }
}