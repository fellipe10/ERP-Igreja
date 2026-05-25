package com.erpigrejas.backend.modules.financeiro.repository;

import com.erpigrejas.backend.modules.financeiro.entity.SequenciaRecibo;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SequenciaReciboRepository extends JpaRepository<SequenciaRecibo, Integer> {

    /** Busca com lock pessimista para garantir sequência única em ambiente concorrente. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM SequenciaRecibo s WHERE s.ano = :ano")
    Optional<SequenciaRecibo> findByAnoForUpdate(@Param("ano") Integer ano);
}
