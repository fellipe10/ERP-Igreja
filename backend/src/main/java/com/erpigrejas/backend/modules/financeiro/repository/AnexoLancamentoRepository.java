package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.AnexoLancamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AnexoLancamentoRepository extends JpaRepository<AnexoLancamento, Long> {

    /** Lista metadados dos anexos (sem o campo 'dados') para não carregar BYTEA em memória. */
    @Query("""
        SELECT new com.erpigrejas.backend.modules.financeiro.entity.AnexoLancamento(
            a.id, a.lancamentoId, a.nomeArquivo, a.contentType, null, a.tamanho, a.uploadPor, a.uploadEm
        )
        FROM AnexoLancamento a
        WHERE a.lancamentoId = :lancamentoId
        ORDER BY a.uploadEm DESC
    """)
    List<AnexoLancamento> findMetadataByLancamentoId(@Param("lancamentoId") Long lancamentoId);
}
