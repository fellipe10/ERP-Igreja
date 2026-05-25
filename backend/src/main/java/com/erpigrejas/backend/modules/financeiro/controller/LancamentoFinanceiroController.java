package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.LancamentoRequestDTO;
import com.erpigrejas.backend.modules.financeiro.dto.LancamentoResponseDTO;
import com.erpigrejas.backend.modules.financeiro.dto.RelatorioAnualDTO;
import com.erpigrejas.backend.modules.financeiro.dto.RelatorioMensalDTO;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import com.erpigrejas.backend.modules.financeiro.service.ExportService;
import com.erpigrejas.backend.modules.financeiro.service.LancamentoFinanceiroService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/financeiro/lancamentos")
@RequiredArgsConstructor
public class LancamentoFinanceiroController {

    private final LancamentoFinanceiroService lancamentoService;
    private final ExportService               exportService;

    /** Listagem paginada com filtros. */
    @GetMapping
    public Page<LancamentoResponseDTO> listar(
            @RequestParam(required = false) TipoLancamento tipo,
            @RequestParam(required = false) String competencia,
            @RequestParam(required = false) Long membroId,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) Long centroCustoId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return lancamentoService.listar(
                tipo, competencia, membroId, categoriaId, centroCustoId, status,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "dataLancamento")));
    }

    /** Detalhe de um lançamento. */
    @GetMapping("/{id}")
    public LancamentoResponseDTO buscarPorId(@PathVariable Long id) {
        return lancamentoService.buscarPorId(id);
    }

    /** Histórico financeiro de um membro (dízimos/ofertas). */
    @GetMapping("/membro/{membroId}")
    public List<LancamentoResponseDTO> historicoMembro(@PathVariable Long membroId) {
        return lancamentoService.historicoMembro(membroId);
    }

    /** Relatório mensal — entradas vs. saídas + saldo. */
    @GetMapping("/relatorio/mensal")
    public RelatorioMensalDTO relatorioMensal(@RequestParam String competencia) {
        return lancamentoService.relatorioMensal(competencia);
    }

    /** Relatório anual — evolução mês a mês. */
    @GetMapping("/relatorio/anual")
    public RelatorioAnualDTO relatorioAnual(@RequestParam int ano) {
        return lancamentoService.relatorioAnual(ano);
    }

    /** Export Excel dos lançamentos de uma competência. */
    @GetMapping("/exportar/excel")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public ResponseEntity<byte[]> exportarExcel(@RequestParam String competencia) throws IOException {
        List<LancamentoResponseDTO> dados = lancamentoService.listar(
                null, competencia, null, null, null, null,
                PageRequest.of(0, 10000, Sort.by(Sort.Direction.ASC, "dataLancamento"))
        ).getContent();

        byte[] excel = exportService.gerarExcelLancamentos(competencia, dados);
        String filename = "lancamentos-" + competencia + ".xlsx";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(excel);
    }

    /** Cria novo lançamento. */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<LancamentoResponseDTO> criar(
            @Valid @RequestBody LancamentoRequestDTO dto,
            Authentication auth) {
        String usuario = auth != null ? auth.getName() : "sistema";
        return ResponseEntity.status(201).body(lancamentoService.criar(dto, usuario));
    }

    /** Atualiza um lançamento existente. */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public LancamentoResponseDTO atualizar(
            @PathVariable Long id,
            @Valid @RequestBody LancamentoRequestDTO dto,
            Authentication auth) {
        String usuario = auth != null ? auth.getName() : "sistema";
        return lancamentoService.atualizar(id, dto, usuario);
    }

    /** Cancela um lançamento com motivo. */
    @PatchMapping("/{id}/cancelar")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public LancamentoResponseDTO cancelar(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String usuario = auth != null ? auth.getName() : "sistema";
        return lancamentoService.cancelar(id, body.get("motivo"), usuario);
    }
}
