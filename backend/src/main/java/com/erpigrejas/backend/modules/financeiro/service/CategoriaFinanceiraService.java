package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.CategoriaFinanceiraDTO;
import com.erpigrejas.backend.modules.financeiro.entity.CategoriaFinanceira;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import com.erpigrejas.backend.modules.financeiro.repository.CategoriaFinanceiraRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoriaFinanceiraService {

    private final CategoriaFinanceiraRepository categoriaRepository;

    @Transactional(readOnly = true)
    public List<CategoriaFinanceiraDTO> listarAtivas() {
        return categoriaRepository.findByAtivaTrue()
                                  .stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<CategoriaFinanceiraDTO> listarPorTipo(final TipoLancamento tipo) {
        return categoriaRepository.findByTipoAndAtivaTrue(tipo)
                                  .stream().map(this::toDTO).toList();
    }

    @Transactional
    public CategoriaFinanceiraDTO criar(final CategoriaFinanceiraDTO dto) {
        final CategoriaFinanceira categoria = CategoriaFinanceira.builder()
                                                           .nome(dto.getNome())
                                                           .tipo(dto.getTipo())
                                                           .descricao(dto.getDescricao())
                                                           .ativa(true)
                                                           .build();
        return toDTO(categoriaRepository.save(categoria));
    }

    @Transactional
    public CategoriaFinanceiraDTO atualizar(final Long id, final CategoriaFinanceiraDTO dto) {
        final CategoriaFinanceira categoria = findOrThrow(id);
        categoria.setNome(dto.getNome());
        categoria.setDescricao(dto.getDescricao());
        // tipo não é editável após criação para manter integridade dos lançamentos
        return toDTO(categoriaRepository.save(categoria));
    }

    @Transactional
    public void desativar(final Long id) {
        final CategoriaFinanceira categoria = findOrThrow(id);
        categoria.setAtiva(false);
        categoriaRepository.save(categoria);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private CategoriaFinanceira findOrThrow(final Long id) {
        return categoriaRepository.findById(id)
                                  .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                                          "Categoria não encontrada: " + id));
    }

    private CategoriaFinanceiraDTO toDTO(final CategoriaFinanceira c) {
        return new CategoriaFinanceiraDTO(
                c.getId(), c.getNome(), c.getTipo(), c.getDescricao(), c.getAtiva()
        );
    }
}
