package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.LancamentoRecorrente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LancamentoRecorrenteRepository extends JpaRepository<LancamentoRecorrente, Long> {

    List<LancamentoRecorrente> findByAtivoTrueOrderByDescricao();

    List<LancamentoRecorrente> findAllByOrderByAtivoDescDescricaoAsc();
}
