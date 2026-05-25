package com.erpigrejas.backend.modules.financeiro.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Representa o estado de uma competência financeira (aberta ou fechada).
 * Períodos fechados não permitem criação, edição ou cancelamento de lançamentos.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "periodo_financeiro")
public class PeriodoFinanceiro {

    /** Competência no formato YYYY-MM. */
    @Id
    private String competencia;

    @Column(nullable = false)
    @Builder.Default
    private Boolean fechado = false;

    @Column(name = "fechado_por", length = 100)
    private String fechadoPor;

    @Column(name = "fechado_em")
    private LocalDateTime fechadoEm;
}
