package com.erpigrejas.backend.modules.membro.dto;

import com.erpigrejas.backend.modules.membro.entity.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MembroRequestDTO {

    // Dados pessoais
    @NotBlank(message = "O nome é obrigatório")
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
    private TipoVinculo tipoVinculo;
    private Long conjugeId;

    // Extras
    private String observacoes;
}
