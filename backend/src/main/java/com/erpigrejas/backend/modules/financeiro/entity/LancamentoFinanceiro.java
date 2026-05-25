package com.erpigrejas.backend.modules.financeiro.entity;

import com.erpigrejas.backend.modules.membro.entity.Membro;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Entity
@Table(name = "lancamento_financeiro")
public class LancamentoFinanceiro {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private TipoLancamento tipo;
    
    @Column(nullable = false, length = 300)
    private String descricao;
    
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal valor;
    
    @Column(name = "data_lancamento", nullable = false)
    private LocalDate dataLancamento;
    
    @Column(nullable = false, length = 7) // YYYY-MM
    private String competencia;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaFinanceira categoria;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "membro_id")
    private Membro membro;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "forma_pagamento", nullable = false, length = 30)
    @Builder.Default
    private FormaPagamento formaPagamento = FormaPagamento.DINHEIRO;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private StatusLancamento status = StatusLancamento.CONFIRMADO;
    
    @Column(name = "numero_recibo", length = 30)
    private String numeroRecibo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "centro_custo_id")
    private CentroCusto centroCusto;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_documento", nullable = false, length = 30)
    @Builder.Default
    private TipoDocumento tipoDocumento = TipoDocumento.SEM_DOCUMENTO;

    @Column(name = "numero_documento", length = 60)
    private String numeroDocumento;

    @Column(columnDefinition = "TEXT")
    private String observacoes;
    
    @Column(name = "criado_por", length = 100)
    private String criadoPor;

    @Column(name = "atualizado_por", length = 100)
    private String atualizadoPor;

    @Column(name = "motivo_cancelamento", columnDefinition = "TEXT")
    private String motivoCancelamento;

    @CreationTimestamp
    @Column(name = "criado_em", updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em")
    private LocalDateTime atualizadoEm;
}