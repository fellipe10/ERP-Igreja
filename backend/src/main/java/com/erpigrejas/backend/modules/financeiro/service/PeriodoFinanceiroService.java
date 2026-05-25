package com.erpigrejas.backend.modules.financeiro.service;

import com.erpigrejas.backend.modules.financeiro.dto.PeriodoFinanceiroDTO;
import com.erpigrejas.backend.modules.financeiro.entity.PeriodoFinanceiro;
import com.erpigrejas.backend.modules.financeiro.repository.PeriodoFinanceiroRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PeriodoFinanceiroService {

    private final PeriodoFinanceiroRepository periodoRepository;

    // ── Consultas ─────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<PeriodoFinanceiroDTO> listarTodos() {
        return periodoRepository.findAllByOrderByCompetenciaDesc()
                .stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public boolean isFechado(final String competencia) {
        return periodoRepository.existsByCompetenciaAndFechadoTrue(competencia);
    }

    // ── Fechamento e reabertura ───────────────────────────────────────────────

    @Transactional
    public PeriodoFinanceiroDTO fechar(final String competencia, final String usuario) {
        final PeriodoFinanceiro periodo = periodoRepository.findById(competencia)
                .orElse(PeriodoFinanceiro.builder().competencia(competencia).build());

        if (Boolean.TRUE.equals(periodo.getFechado())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Período " + competencia + " já está fechado.");
        }

        periodo.setFechado(true);
        periodo.setFechadoPor(usuario);
        periodo.setFechadoEm(LocalDateTime.now());
        return toDTO(periodoRepository.save(periodo));
    }

    @Transactional
    public PeriodoFinanceiroDTO reabrir(final String competencia, final String usuario) {
        final PeriodoFinanceiro periodo = periodoRepository.findById(competencia)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Período não encontrado: " + competencia));

        if (!Boolean.TRUE.equals(periodo.getFechado())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Período " + competencia + " já está aberto.");
        }

        periodo.setFechado(false);
        periodo.setFechadoPor(usuario);
        periodo.setFechadoEm(LocalDateTime.now());
        return toDTO(periodoRepository.save(periodo));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /** Lança exceção se a competência estiver fechada. */
    public void assertAberto(final String competencia) {
        if (isFechado(competencia)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "O período " + competencia + " está fechado e não aceita mais alterações. " +
                    "Solicite a reabertura ao administrador."
            );
        }
    }

    private PeriodoFinanceiroDTO toDTO(final PeriodoFinanceiro p) {
        return new PeriodoFinanceiroDTO(p.getCompetencia(), p.getFechado(), p.getFechadoPor(), p.getFechadoEm());
    }
}
