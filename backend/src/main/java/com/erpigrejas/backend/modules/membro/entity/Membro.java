package com.erpigrejas.backend.modules.membro.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "membro")
public class Membro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── Dados pessoais ──────────────────────────────────────────────────────

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(name = "nome_social", length = 150)
    private String nomeSocial;

    @Column(length = 14)
    private String cpf;

    @Column(length = 20)
    private String rg;

    @Column(name = "data_nascimento")
    private LocalDate dataNascimento;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private Sexo sexo;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_civil", length = 30)
    private EstadoCivil estadoCivil;

    @Column(length = 100)
    private String profissao;

    @Column(length = 100)
    private String naturalidade;

    @Column(length = 100)
    private String nacionalidade;

    @Column(name = "foto_url", length = 500)
    private String fotoUrl;

    // ── Contato ─────────────────────────────────────────────────────────────

    @Column(length = 150)
    private String email;

    @Column(length = 20)
    private String telefone;

    @Column(length = 20)
    private String celular;

    // ── Endereço ────────────────────────────────────────────────────────────

    @Column(length = 9)
    private String cep;

    @Column(length = 200)
    private String logradouro;

    @Column(length = 10)
    private String numero;

    @Column(length = 100)
    private String complemento;

    @Column(length = 100)
    private String bairro;

    @Column(length = 100)
    private String cidade;

    @Column(length = 2)
    private String estado;

    // ── Status ──────────────────────────────────────────────────────────────

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private StatusMembro status = StatusMembro.ATIVO;

    @Column(name = "data_alteracao_status")
    private LocalDate dataAlteracaoStatus;

    @Column(name = "motivo_saida", columnDefinition = "TEXT")
    private String motivoSaida;

    @Column(name = "igreja_destino", length = 200)
    private String igrejaDestino;

    // ── Histórico espiritual ─────────────────────────────────────────────────

    @Column(name = "data_conversao")
    private LocalDate dataConversao;

    @Column(name = "data_batismo_agua")
    private LocalDate dataBatismoAgua;

    @Column(name = "data_batismo_espirito")
    private LocalDate dataBatismoEspirito;

    @Column(name = "data_ingresso")
    private LocalDate dataIngresso;

    @Enumerated(EnumType.STRING)
    @Column(name = "forma_ingresso", length = 50)
    private FormaIngresso formaIngresso;

    // ── Vínculo familiar (auto-referência) ──────────────────────────────────

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responsavel_id")
    private Membro responsavel;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_vinculo", length = 30)
    private TipoVinculo tipoVinculo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conjuge_id")
    private Membro conjuge;

    // ── Extras ──────────────────────────────────────────────────────────────

    @Column(columnDefinition = "TEXT")
    private String observacoes;

    @Column(name = "criado_por", length = 100)
    private String criadoPor;

    @CreationTimestamp
    @Column(name = "criado_em", updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    @Column(name = "atualizado_em")
    private LocalDateTime atualizadoEm;
}
