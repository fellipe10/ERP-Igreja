package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.OrcamentoDTO;
import com.erpigrejas.backend.modules.financeiro.entity.CategoriaFinanceira;
import com.erpigrejas.backend.modules.financeiro.entity.Orcamento;
import com.erpigrejas.backend.modules.financeiro.repository.CategoriaFinanceiraRepository;
import com.erpigrejas.backend.modules.financeiro.repository.LancamentoFinanceiroRepository;
import com.erpigrejas.backend.modules.financeiro.repository.OrcamentoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrcamentoService {

    private final OrcamentoRepository             orcamentoRepository;
    private final CategoriaFinanceiraRepository   categoriaRepository;
    private final LancamentoFinanceiroRepository  lancamentoRepository;

    // ── Consulta ──────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<OrcamentoDTO> listarPorCompetencia(final String competencia) {
        return orcamentoRepository.findByCompetenciaOrderByCategoriaNome(competencia)
                .stream().map(o -> toDTO(o, competencia)).toList();
    }

    // ── Salvar (criar ou atualizar) ───────────────────────────────────────────

    @Transactional
    public OrcamentoDTO salvar(final String competencia, final Long categoriaId, final BigDecimal valorPlanejado) {
        final CategoriaFinanceira cat = categoriaRepository.findById(categoriaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Categoria não encontrada: " + categoriaId));

        final Orcamento orc = orcamentoRepository
                .findByCompetenciaAndCategoriaId(competencia, categoriaId)
                .orElse(Orcamento.builder().competencia(competencia).categoria(cat).build());

        orc.setValorPlanejado(valorPlanejado);
        return toDTO(orcamentoRepository.save(orc), competencia);
    }

    @Transactional
    public void excluir(final Long id) {
        orcamentoRepository.deleteById(id);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private OrcamentoDTO toDTO(final Orcamento o, final String competencia) {
        final BigDecimal realizadoCategoria = calcularRealizadoPorCategoria(competencia, o.getCategoria().getId());

        final double pct = o.getValorPlanejado().compareTo(BigDecimal.ZERO) > 0
                ? realizadoCategoria.divide(o.getValorPlanejado(), 4, RoundingMode.HALF_UP)
                         .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        return new OrcamentoDTO(
                o.getId(),
                o.getCompetencia(),
                o.getCategoria().getId(),
                o.getCategoria().getNome(),
                o.getCategoria().getTipo(),
                o.getValorPlanejado(),
                realizadoCategoria,
                Math.round(pct * 10.0) / 10.0
        );
    }

    private BigDecimal calcularRealizadoPorCategoria(final String competencia, final Long categoriaId) {
        return lancamentoRepository.somarPorCompetenciaECategoria(competencia, categoriaId);
    }
}
