package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.AnexoDTO;
import com.erpigrejas.backend.modules.financeiro.entity.AnexoLancamento;
import com.erpigrejas.backend.modules.financeiro.service.AnexoLancamentoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/financeiro/lancamentos/{lancamentoId}/anexos")
@RequiredArgsConstructor
public class AnexoLancamentoController {

    private final AnexoLancamentoService anexoService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public List<AnexoDTO> listar(@PathVariable Long lancamentoId) {
        return anexoService.listarPorLancamento(lancamentoId);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<AnexoDTO> upload(
            @PathVariable Long lancamentoId,
            @RequestParam("file") MultipartFile file,
            Authentication auth) throws IOException {
        String usuario = auth != null ? auth.getName() : "sistema";
        return ResponseEntity.status(201).body(anexoService.upload(lancamentoId, file, usuario));
    }

    @GetMapping("/{anexoId}/download")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public ResponseEntity<byte[]> download(
            @PathVariable Long lancamentoId,
            @PathVariable Long anexoId) {
        AnexoLancamento anexo = anexoService.download(anexoId);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(anexo.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + anexo.getNomeArquivo() + "\"")
                .body(anexo.getDados());
    }

    @DeleteMapping("/{anexoId}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<Void> excluir(
            @PathVariable Long lancamentoId,
            @PathVariable Long anexoId) {
        anexoService.excluir(anexoId);
        return ResponseEntity.noContent().build();
    }
}
