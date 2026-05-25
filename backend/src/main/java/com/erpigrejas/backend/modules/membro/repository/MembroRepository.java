package com.erpigrejas.backend.modules.membro.repository;

import com.erpigrejas.backend.modules.membro.entity.Membro;
import com.erpigrejas.backend.modules.membro.entity.StatusMembro;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MembroRepository extends JpaRepository<Membro, Long> {

    boolean existsByCpf(String cpf);

    Optional<Membro> findByCpf(String cpf);

    /**
     * Busca paginada com filtros opcionais de nome, status e cidade.
     * Parâmetros nulos são ignorados (sem filtro).
     */
    @Query("""
        SELECT m FROM Membro m
        WHERE (CAST(:nome AS string)   IS NULL OR LOWER(m.nome)   LIKE LOWER(CONCAT('%', CAST(:nome AS string),   '%')))
          AND (:status IS NULL OR m.status         = :status)
          AND (CAST(:cidade AS string) IS NULL OR LOWER(m.cidade)  LIKE LOWER(CONCAT('%', CAST(:cidade AS string), '%')))
    """)
    Page<Membro> buscarComFiltros(
        @Param("nome")   String nome,
        @Param("status") StatusMembro status,
        @Param("cidade") String cidade,
        Pageable pageable
    );

    /** Retorna todos os membros vinculados a um responsável (família). */
    @Query("SELECT m FROM Membro m WHERE m.responsavel.id = :responsavelId")
    List<Membro> findByResponsavelId(@Param("responsavelId") Long responsavelId);

    /** Conta membros por status — útil para o dashboard. */
    long countByStatus(StatusMembro status);
}
