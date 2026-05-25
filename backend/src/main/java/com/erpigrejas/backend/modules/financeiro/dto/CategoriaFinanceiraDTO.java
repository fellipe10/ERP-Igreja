package com.erpigrejas.backend.modules.financeiro.dto;

import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoriaFinanceiraDTO {
    private Long id;
    private String nome;
    private TipoLancamento tipo;
    private String descricao;
    private Boolean ativa;
}