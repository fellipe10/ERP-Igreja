package com.erpigrejas.backend.modules.financeiro.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Controla a numeração sequencial de recibos por ano.
 * Utiliza lock pessimista para garantir unicidade em ambiente concorrente.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "sequencia_recibo")
public class SequenciaRecibo {

    @Id
    private Integer ano;

    @Column(name = "ultimo_numero", nullable = false)
    private Long ultimoNumero;
}
