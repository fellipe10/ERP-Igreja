package com.erpigrejas.backend.modules.financeiro.dto;

import com.erpigrejas.backend.modules.financeiro.entity.FormaPagamento;
import com.erpigrejas.backend.modules.financeiro.entity.StatusLancamento;
import com.erpigrejas.backend.modules.financeiro.entity.TipoDocumento;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class LancamentoResponseDTO {
    private Long id;
    private TipoLancamento tipo;
    private String descricao;
    private BigDecimal valor;
    private LocalDate dataLancamento;
    private String competencia;
    
    // Categoria
    private Long categoriaId;
    private String categoriaNome;
    
    // Membro (opcional)
    private Long membroId;
    private String membroNome;
    
    // Centro de custo (opcional)
    private Long centroCustoId;
    private String centroCustoNome;

    private FormaPagamento formaPagamento;
    private StatusLancamento status;
    private String numeroRecibo;

    // Documento fiscal
    private TipoDocumento tipoDocumento;
    private String numeroDocumento;

    private String observacoes;
    private String motivoCancelamento;
    private String criadoPor;
    private String atualizadoPor;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
}