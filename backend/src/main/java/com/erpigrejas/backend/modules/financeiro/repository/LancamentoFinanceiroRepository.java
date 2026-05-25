package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.LancamentoFinanceiro;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface LancamentoFinanceiroRepository extends JpaRepository<LancamentoFinanceiro, Long> {

    // ── Listagem com filtros ──────────────────────────────────────────────────

    @Query("""
        SELECT l FROM LancamentoFinanceiro l
        WHERE (:tipo          IS NULL OR l.tipo = :tipo)
          AND (:competencia   IS NULL OR l.competencia = :competencia)
          AND (:membroId      IS NULL OR l.membro.id = :membroId)
          AND (:categoriaId   IS NULL OR l.categoria.id = :categoriaId)
          AND (:centroCustoId IS NULL OR l.centroCusto.id = :centroCustoId)
          AND (:status        IS NULL OR CAST(l.status AS string) = :status)
        ORDER BY l.dataLancamento DESC
    """)
    Page<LancamentoFinanceiro> buscarComFiltros(
            @Param("tipo")          TipoLancamento tipo,
            @Param("competencia")   String competencia,
            @Param("membroId")      Long membroId,
            @Param("categoriaId")   Long categoriaId,
            @Param("centroCustoId") Long centroCustoId,
            @Param("status")        String status,
            Pageable pageable);

    // ── Somas para relatório mensal ───────────────────────────────────────────

    @Query("""
        SELECT COALESCE(SUM(l.valor), 0)
        FROM LancamentoFinanceiro l
        WHERE l.competencia = :competencia
          AND l.tipo = :tipo
          AND l.status <> 'CANCELADO'
    """)
    BigDecimal somarPorCompetenciaETipo(
            @Param("competencia") String competencia,
            @Param("tipo")        TipoLancamento tipo);

    // ── Dízimos de um membro em uma competência ───────────────────────────────

    @Query("""
        SELECT l FROM LancamentoFinanceiro l
        WHERE l.membro.id = :membroId
          AND l.competencia = :competencia
          AND l.status <> 'CANCELADO'
        ORDER BY l.dataLancamento DESC
    """)
    List<LancamentoFinanceiro> findByMembroECompetencia(
            @Param("membroId")    Long membroId,
            @Param("competencia") String competencia);

    // ── Saldo acumulado (todas as competências até hoje) ──────────────────────

    @Query("""
        SELECT COALESCE(SUM(CASE WHEN l.tipo = 'RECEITA' THEN l.valor ELSE -l.valor END), 0)
        FROM LancamentoFinanceiro l
        WHERE l.dataLancamento <= :ate
          AND l.status <> 'CANCELADO'
    """)
    BigDecimal calcularSaldoAte(@Param("ate") LocalDate ate);

    // ── Soma por competência e categoria específica (para orçamento) ─────────

    @Query("""
        SELECT COALESCE(SUM(l.valor), 0)
        FROM LancamentoFinanceiro l
        WHERE l.competencia = :competencia
          AND l.categoria.id = :categoriaId
          AND l.status <> 'CANCELADO'
    """)
    BigDecimal somarPorCompetenciaECategoria(
            @Param("competencia") String competencia,
            @Param("categoriaId") Long categoriaId);

    // ── Lançamentos por membro (histórico completo) ───────────────────────────

    List<LancamentoFinanceiro> findByMembroIdOrderByDataLancamentoDesc(Long membroId);
}
