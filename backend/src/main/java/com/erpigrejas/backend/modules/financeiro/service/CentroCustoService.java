package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.CentroCustoDTO;
import com.erpigrejas.backend.modules.financeiro.entity.CentroCusto;
import com.erpigrejas.backend.modules.financeiro.repository.CentroCustoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CentroCustoService {

    private final CentroCustoRepository centroCustoRepository;

    @Transactional(readOnly = true)
    public List<CentroCustoDTO> listarAtivos() {
        return centroCustoRepository.findByAtivoTrueOrderByNome()
            .stream().map(this::toDTO).toList();
    }

    @Transactional
    public CentroCustoDTO criar(final CentroCustoDTO dto) {
        final CentroCusto cc = CentroCusto.builder()
            .nome(dto.getNome())
            .descricao(dto.getDescricao())
            .ativo(true)
            .build();
        return toDTO(centroCustoRepository.save(cc));
    }

    @Transactional
    public CentroCustoDTO atualizar(final Long id, final CentroCustoDTO dto) {
        final CentroCusto cc = findOrThrow(id);
        cc.setNome(dto.getNome());
        cc.setDescricao(dto.getDescricao());
        return toDTO(centroCustoRepository.save(cc));
    }

    @Transactional
    public void desativar(final Long id) {
        final CentroCusto cc = findOrThrow(id);
        cc.setAtivo(false);
        centroCustoRepository.save(cc);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private CentroCusto findOrThrow(final Long id) {
        return centroCustoRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Centro de custo não encontrado: " + id));
    }

    private CentroCustoDTO toDTO(final CentroCusto cc) {
        return new CentroCustoDTO(cc.getId(), cc.getNome(), cc.getDescricao(), cc.getAtivo());
    }
}
