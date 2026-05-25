package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.CentroCustoDTO;
import com.erpigrejas.backend.modules.financeiro.service.CentroCustoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/financeiro/centros-custo")
@RequiredArgsConstructor
public class CentroCustoController {

    private final CentroCustoService centroCustoService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','TESOUREIRO')")
    public ResponseEntity<List<CentroCustoDTO>> listar() {
        return ResponseEntity.ok(centroCustoService.listarAtivos());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<CentroCustoDTO> criar(@Valid @RequestBody CentroCustoDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(centroCustoService.criar(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<CentroCustoDTO> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody CentroCustoDTO dto) {
        return ResponseEntity.ok(centroCustoService.atualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {
        centroCustoService.desativar(id);
        return ResponseEntity.noContent().build();
    }
}
