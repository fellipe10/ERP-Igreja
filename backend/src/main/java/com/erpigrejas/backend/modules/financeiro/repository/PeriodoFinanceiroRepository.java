package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.PeriodoFinanceiro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PeriodoFinanceiroRepository extends JpaRepository<PeriodoFinanceiro, String> {

    List<PeriodoFinanceiro> findAllByOrderByCompetenciaDesc();

    boolean existsByCompetenciaAndFechadoTrue(String competencia);
}
