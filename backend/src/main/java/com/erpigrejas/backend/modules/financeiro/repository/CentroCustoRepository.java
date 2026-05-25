package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.CentroCusto;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CentroCustoRepository extends JpaRepository<CentroCusto, Long> {
    List<CentroCusto> findByAtivoTrueOrderByNome();
}
