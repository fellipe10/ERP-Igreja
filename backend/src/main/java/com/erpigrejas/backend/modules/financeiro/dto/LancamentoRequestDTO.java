package com.erpigrejas.backend.modules.financeiro.dto;

import com.erpigrejas.backend.modules.financeiro.entity.FormaPagamento;
import com.erpigrejas.backend.modules.financeiro.entity.StatusLancamento;
import com.erpigrejas.backend.modules.financeiro.entity.TipoDocumento;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class LancamentoRequestDTO {
    
    @NotNull(message = "Tipo é obrigatório (RECEITA ou DESPESA)")
    private TipoLancamento tipo;
    
    @NotBlank(message = "Descrição é obrigatória")
    private String descricao;
    
    @NotNull(message = "Valor é obrigatório")
    @Positive(message = "Valor deve ser positivo")
    private BigDecimal valor;
    
    @NotNull(message = "Data do lançamento é obrigatória")
    private LocalDate dataLancamento;
    
    /** Formato YYYY-MM. Se não informado, é derivado de dataLancamento. */
    private String competencia;
    
    @NotNull(message = "Categoria é obrigatória")
    private Long categoriaId;
    
    /** Opcional — vincula o lançamento a um membro (dízimo/oferta). */
    private Long membroId;
    
    private FormaPagamento formaPagamento = FormaPagamento.DINHEIRO;

    private StatusLancamento status = StatusLancamento.CONFIRMADO;

    /** Opcional — vincula o lançamento a um centro de custo. */
    private Long centroCustoId;

    /** Tipo de documento fiscal/comprovante. Padrão: SEM_DOCUMENTO. */
    private TipoDocumento tipoDocumento = TipoDocumento.SEM_DOCUMENTO;

    /** Número do documento (ex: número da NF, número do recibo). */
    private String numeroDocumento;

    private String observacoes;
}