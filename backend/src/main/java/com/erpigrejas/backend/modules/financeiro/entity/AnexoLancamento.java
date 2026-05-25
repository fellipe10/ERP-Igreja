package com.erpigrejas.backend.modules.financeiro.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "anexo_lancamento")
public class AnexoLancamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "lancamento_id", nullable = false)
    private Long lancamentoId;

    @Column(name = "nome_arquivo", nullable = false, length = 255)
    private String nomeArquivo;

    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    /** Conteúdo binário do arquivo — omitido nas listagens, retornado apenas no download. */
    @Basic(fetch = FetchType.LAZY)
    @Column(nullable = false)
    private byte[] dados;

    private Long tamanho;

    @Column(name = "upload_por", length = 100)
    private String uploadPor;

    @Column(name = "upload_em")
    private LocalDateTime uploadEm;
}
