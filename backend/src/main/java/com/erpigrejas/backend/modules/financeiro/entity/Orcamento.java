package com.erpigrejas.backend.modules.financeiro.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "orcamento",
       uniqueConstraints = @UniqueConstraint(
               name = "uq_orcamento_comp_cat",
               columnNames = {"competencia", "categoria_id"}))
public class Orcamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 7)
    private String competencia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaFinanceira categoria;

    @Column(name = "valor_planejado", nullable = false, precision = 15, scale = 2)
    private BigDecimal valorPlanejado;
}
