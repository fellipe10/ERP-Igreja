package com.erpigrejas.backend.modules.membro.dto;

import com.erpigrejas.backend.modules.membro.entity.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class MembroResponseDTO {

    private Long id;

    // Dados pessoais
    private String nome;
    private String nomeSocial;
    private String cpf;
    private String rg;
    private LocalDate dataNascimento;
    private Sexo sexo;
    private EstadoCivil estadoCivil;
    private String profissao;
    private String naturalidade;
    private String nacionalidade;
    private String fotoUrl;

    // Contato
    private String email;
    private String telefone;
    private String celular;

    // Endereço
    private String cep;
    private String logradouro;
    private String numero;
    private String complemento;
    private String bairro;
    private String cidade;
    private String estado;

    // Status
    private StatusMembro status;
    private LocalDate dataAlteracaoStatus;
    private String motivoSaida;
    private String igrejaDestino;

    // Histórico espiritual
    private LocalDate dataConversao;
    private LocalDate dataBatismoAgua;
    private LocalDate dataBatismoEspirito;
    private LocalDate dataIngresso;
    private FormaIngresso formaIngresso;

    // Vínculo familiar
    private Long responsavelId;
    private String responsavelNome;
    private TipoVinculo tipoVinculo;
    private Long conjugeId;
    private String conjugeNome;

    // Extras
    private String observacoes;
    private String criadoPor;
    private LocalDateTime criadoEm;
    private LocalDateTime atualizadoEm;
}
