package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.OrcamentoDTO;
import com.erpigrejas.backend.modules.financeiro.service.OrcamentoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/financeiro/orcamento")
@RequiredArgsConstructor
public class OrcamentoController {

    private final OrcamentoService orcamentoService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public List<OrcamentoDTO> listar(@RequestParam String competencia) {
        return orcamentoService.listarPorCompetencia(competencia);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<OrcamentoDTO> salvar(@RequestBody Map<String, Object> body) {
        String competencia   = (String) body.get("competencia");
        Long categoriaId     = Long.valueOf(body.get("categoriaId").toString());
        BigDecimal valor     = new BigDecimal(body.get("valorPlanejado").toString());
        return ResponseEntity.ok(orcamentoService.salvar(competencia, categoriaId, valor));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {
        orcamentoService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
