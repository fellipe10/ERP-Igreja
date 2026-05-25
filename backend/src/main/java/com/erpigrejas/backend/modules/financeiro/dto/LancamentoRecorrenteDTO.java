package com.erpigrejas.backend.modules.financeiro.dto;

import com.erpigrejas.backend.modules.financeiro.entity.FormaPagamento;
import com.erpigrejas.backend.modules.financeiro.entity.TipoDocumento;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class LancamentoRecorrenteDTO {
    private Long id;
    private String descricao;
    private BigDecimal valor;
    private TipoLancamento tipo;
    private Integer diaVencimento;

    private Long categoriaId;
    private String categoriaNome;

    private Long centroCustoId;
    private String centroCustoNome;

    private Long membroId;

    private FormaPagamento formaPagamento;
    private TipoDocumento tipoDocumento;
    private String observacoes;

    private Boolean ativo;
    private String criadoPor;
    private LocalDateTime criadoEm;
}
