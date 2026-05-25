package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.CategoriaFinanceira;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoriaFinanceiraRepository extends JpaRepository<CategoriaFinanceira, Long> {
    
    List<CategoriaFinanceira> findByAtivaTrue();
    
    List<CategoriaFinanceira> findByTipoAndAtivaTrue(TipoLancamento tipo);
}