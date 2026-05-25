package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.Orcamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OrcamentoRepository extends JpaRepository<Orcamento, Long> {

    List<Orcamento> findByCompetenciaOrderByCategoriaNome(String competencia);

    Optional<Orcamento> findByCompetenciaAndCategoriaId(String competencia, Long categoriaId);

    @Query("SELECT o FROM Orcamento o WHERE o.competencia LIKE :anoPrefix%")
    List<Orcamento> findByAno(@Param("anoPrefix") String anoPrefix);
}
