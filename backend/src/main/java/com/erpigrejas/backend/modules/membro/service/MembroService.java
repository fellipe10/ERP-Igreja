package com.erpigrejas.backend.modules.membro.service;

import com.erpigrejas.backend.modules.membro.dto.*;
import com.erpigrejas.backend.modules.membro.entity.*;
import com.erpigrejas.backend.modules.membro.repository.MembroRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MembroService {

    private final MembroRepository membroRepository;

    // ── Listagem e busca ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<MembroResumoDTO> listar(final String nome, final StatusMembro status, final String cidade, final Pageable pageable) {
        return membroRepository
            .buscarComFiltros(nome, status, cidade, pageable)
            .map(this::toResumoDTO);
    }

    @Transactional(readOnly = true)
    public MembroResponseDTO buscarPorId(final Long id) {
        return toResponseDTO(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<MembroResumoDTO> buscarFamilia(final Long responsavelId) {
        findOrThrow(responsavelId); // valida que o responsável existe
        return membroRepository.findByResponsavelId(responsavelId)
            .stream().map(this::toResumoDTO).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Long> contadores() {
        return Map.of(
            "ativos",       membroRepository.countByStatus(StatusMembro.ATIVO),
            "visitantes",   membroRepository.countByStatus(StatusMembro.VISITANTE),
            "inativos",     membroRepository.countByStatus(StatusMembro.INATIVO),
            "transferidos", membroRepository.countByStatus(StatusMembro.TRANSFERIDO)
        );
    }

    // ── Criação e edição ─────────────────────────────────────────────────────

    @Transactional
    public MembroResponseDTO criar(final MembroRequestDTO dto, final String criadoPor) {
        validarCpfUnico(dto.getCpf(), null);

        final Membro membro = new Membro();
        preencherCampos(membro, dto);
        membro.setCriadoPor(criadoPor);

        // Data de ingresso padrão = hoje se não informada
        if (membro.getDataIngresso() == null) {
            membro.setDataIngresso(LocalDate.now());
        }
        // Status padrão = ATIVO
        if (membro.getStatus() == null) {
            membro.setStatus(StatusMembro.ATIVO);
        }

        return toResponseDTO(membroRepository.save(membro));
    }

    @Transactional
    public MembroResponseDTO atualizar(final Long id, final MembroRequestDTO dto) {
        final Membro membro = findOrThrow(id);
        validarCpfUnico(dto.getCpf(), id);

        final StatusMembro statusAnterior = membro.getStatus();
        preencherCampos(membro, dto);

        // Registra data de alteração quando o status muda
        if (dto.getStatus() != null && !dto.getStatus().equals(statusAnterior)) {
            membro.setDataAlteracaoStatus(LocalDate.now());
        }

        return toResponseDTO(membroRepository.save(membro));
    }

    // ── Ações de status ──────────────────────────────────────────────────────

    @Transactional
    public MembroResponseDTO inativar(final Long id, final String motivo) {
        final Membro membro = findOrThrow(id);
        membro.setStatus(StatusMembro.INATIVO);
        membro.setMotivoSaida(motivo);
        membro.setDataAlteracaoStatus(LocalDate.now());
        return toResponseDTO(membroRepository.save(membro));
    }

    @Transactional
    public MembroResponseDTO transferir(final Long id, final String igrejaDestino) {
        final Membro membro = findOrThrow(id);
        membro.setStatus(StatusMembro.TRANSFERIDO);
        membro.setIgrejaDestino(igrejaDestino);
        membro.setDataAlteracaoStatus(LocalDate.now());
        return toResponseDTO(membroRepository.save(membro));
    }

    @Transactional
    public MembroResponseDTO reativar(final Long id) {
        final Membro membro = findOrThrow(id);
        membro.setStatus(StatusMembro.ATIVO);
        membro.setDataAlteracaoStatus(LocalDate.now());
        membro.setMotivoSaida(null);
        membro.setIgrejaDestino(null);
        return toResponseDTO(membroRepository.save(membro));
    }

    // ── Helpers internos ─────────────────────────────────────────────────────

    private Membro findOrThrow(final Long id) {
        return membroRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Membro não encontrado: " + id));
    }

    private void validarCpfUnico(final String cpf, final Long idAtual) {
        if (cpf == null || cpf.isBlank()) return;
        membroRepository.findByCpf(cpf).ifPresent(m -> {
            if (!m.getId().equals(idAtual)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "CPF já cadastrado para outro membro");
            }
        });
    }

    private void preencherCampos(final Membro m, final MembroRequestDTO dto) {
        // Dados pessoais
        m.setNome(dto.getNome());
        m.setNomeSocial(dto.getNomeSocial());
        m.setCpf(dto.getCpf());
        m.setRg(dto.getRg());
        m.setDataNascimento(dto.getDataNascimento());
        m.setSexo(dto.getSexo());
        m.setEstadoCivil(dto.getEstadoCivil());
        m.setProfissao(dto.getProfissao());
        m.setNaturalidade(dto.getNaturalidade());
        m.setNacionalidade(dto.getNacionalidade() != null ? dto.getNacionalidade() : "Brasileira");
        m.setFotoUrl(dto.getFotoUrl());

        // Contato
        m.setEmail(dto.getEmail());
        m.setTelefone(dto.getTelefone());
        m.setCelular(dto.getCelular());

        // Endereço
        m.setCep(dto.getCep());
        m.setLogradouro(dto.getLogradouro());
        m.setNumero(dto.getNumero());
        m.setComplemento(dto.getComplemento());
        m.setBairro(dto.getBairro());
        m.setCidade(dto.getCidade());
        m.setEstado(dto.getEstado());

        // Status
        if (dto.getStatus() != null) m.setStatus(dto.getStatus());
        m.setMotivoSaida(dto.getMotivoSaida());
        m.setIgrejaDestino(dto.getIgrejaDestino());

        // Histórico espiritual
        m.setDataConversao(dto.getDataConversao());
        m.setDataBatismoAgua(dto.getDataBatismoAgua());
        m.setDataBatismoEspirito(dto.getDataBatismoEspirito());
        m.setDataIngresso(dto.getDataIngresso());
        m.setFormaIngresso(dto.getFormaIngresso());

        // Vínculos familiares
        if (dto.getResponsavelId() != null) {
            m.setResponsavel(findOrThrow(dto.getResponsavelId()));
            m.setTipoVinculo(dto.getTipoVinculo());
        } else {
            m.setResponsavel(null);
            m.setTipoVinculo(null);
        }

        if (dto.getConjugeId() != null) {
            m.setConjuge(findOrThrow(dto.getConjugeId()));
        } else {
            m.setConjuge(null);
        }

        m.setObservacoes(dto.getObservacoes());
    }

    private MembroResumoDTO toResumoDTO(final Membro m) {
        // Exibe nome social se disponível
        final String nomeExibicao = (m.getNomeSocial() != null && !m.getNomeSocial().isBlank())
            ? m.getNomeSocial()
            : m.getNome();
        return new MembroResumoDTO(
            m.getId(),
            nomeExibicao,
            m.getCelular(),
            m.getEmail(),
            m.getDataNascimento(),
            m.getStatus(),
            m.getFotoUrl()
        );
    }

    private MembroResponseDTO toResponseDTO(final Membro m) {
        final MembroResponseDTO dto = new MembroResponseDTO();
        dto.setId(m.getId());
        dto.setNome(m.getNome());
        dto.setNomeSocial(m.getNomeSocial());
        dto.setCpf(m.getCpf());
        dto.setRg(m.getRg());
        dto.setDataNascimento(m.getDataNascimento());
        dto.setSexo(m.getSexo());
        dto.setEstadoCivil(m.getEstadoCivil());
        dto.setProfissao(m.getProfissao());
        dto.setNaturalidade(m.getNaturalidade());
        dto.setNacionalidade(m.getNacionalidade());
        dto.setFotoUrl(m.getFotoUrl());

        dto.setEmail(m.getEmail());
        dto.setTelefone(m.getTelefone());
        dto.setCelular(m.getCelular());

        dto.setCep(m.getCep());
        dto.setLogradouro(m.getLogradouro());
        dto.setNumero(m.getNumero());
        dto.setComplemento(m.getComplemento());
        dto.setBairro(m.getBairro());
        dto.setCidade(m.getCidade());
        dto.setEstado(m.getEstado());

        dto.setStatus(m.getStatus());
        dto.setDataAlteracaoStatus(m.getDataAlteracaoStatus());
        dto.setMotivoSaida(m.getMotivoSaida());
        dto.setIgrejaDestino(m.getIgrejaDestino());

        dto.setDataConversao(m.getDataConversao());
        dto.setDataBatismoAgua(m.getDataBatismoAgua());
        dto.setDataBatismoEspirito(m.getDataBatismoEspirito());
        dto.setDataIngresso(m.getDataIngresso());
        dto.setFormaIngresso(m.getFormaIngresso());

        if (m.getResponsavel() != null) {
            dto.setResponsavelId(m.getResponsavel().getId());
            dto.setResponsavelNome(m.getResponsavel().getNome());
        }
        dto.setTipoVinculo(m.getTipoVinculo());

        if (m.getConjuge() != null) {
            dto.setConjugeId(m.getConjuge().getId());
            dto.setConjugeNome(m.getConjuge().getNome());
        }

        dto.setObservacoes(m.getObservacoes());
        dto.setCriadoPor(m.getCriadoPor());
        dto.setCriadoEm(m.getCriadoEm());
        dto.setAtualizadoEm(m.getAtualizadoEm());

        return dto;
    }
}
