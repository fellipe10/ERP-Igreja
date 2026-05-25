package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.PeriodoFinanceiroDTO;
import com.erpigrejas.backend.modules.financeiro.service.PeriodoFinanceiroService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/financeiro/periodos")
@RequiredArgsConstructor
public class PeriodoFinanceiroController {

    private final PeriodoFinanceiroService periodoService;

    /** Lista todos os períodos registrados (abertos e fechados). */
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public List<PeriodoFinanceiroDTO> listar() {
        return periodoService.listarTodos();
    }

    /** Verifica se uma competência específica está fechada. */
    @GetMapping("/{competencia}/status")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public ResponseEntity<Boolean> status(@PathVariable String competencia) {
        return ResponseEntity.ok(periodoService.isFechado(competencia));
    }

    /** Fecha o período — nenhum lançamento pode ser criado/editado nessa competência. */
    @PostMapping("/{competencia}/fechar")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PeriodoFinanceiroDTO> fechar(
            @PathVariable String competencia,
            Authentication auth) {
        String usuario = auth != null ? auth.getName() : "sistema";
        return ResponseEntity.ok(periodoService.fechar(competencia, usuario));
    }

    /** Reabre o período — somente ADMIN pode fazer isso. */
    @PostMapping("/{competencia}/reabrir")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PeriodoFinanceiroDTO> reabrir(
            @PathVariable String competencia,
            Authentication auth) {
        String usuario = auth != null ? auth.getName() : "sistema";
        return ResponseEntity.ok(periodoService.reabrir(competencia, usuario));
    }
}
