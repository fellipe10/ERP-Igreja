package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.LancamentoRecorrenteDTO;
import com.erpigrejas.backend.modules.financeiro.dto.LancamentoResponseDTO;
import com.erpigrejas.backend.modules.financeiro.service.LancamentoRecorrenteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/financeiro/recorrentes")
@RequiredArgsConstructor
public class LancamentoRecorrenteController {

    private final LancamentoRecorrenteService recorrenteService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public List<LancamentoRecorrenteDTO> listar() {
        return recorrenteService.listarTodos();
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<LancamentoRecorrenteDTO> criar(
            @RequestBody LancamentoRecorrenteDTO dto,
            Authentication auth) {
        String usuario = auth != null ? auth.getName() : "sistema";
        return ResponseEntity.status(HttpStatus.CREATED).body(recorrenteService.criar(dto, usuario));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public LancamentoRecorrenteDTO atualizar(
            @PathVariable Long id,
            @RequestBody LancamentoRecorrenteDTO dto) {
        return recorrenteService.atualizar(id, dto);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {
        recorrenteService.desativar(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Gera os lançamentos do mês para todos os recorrentes ativos.
     * Body: { "competencia": "2025-05" }
     */
    @PostMapping("/gerar")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<List<LancamentoResponseDTO>> gerarParaCompetencia(
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String competencia = body.get("competencia");
        String usuario = auth != null ? auth.getName() : "sistema";
        List<LancamentoResponseDTO> gerados = recorrenteService.gerarParaCompetencia(competencia, usuario);
        return ResponseEntity.ok(gerados);
    }
}
