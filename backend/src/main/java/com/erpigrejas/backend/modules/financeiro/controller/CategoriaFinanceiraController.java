package com.erpigrejas.backend.modules.financeiro.controller;

import com.erpigrejas.backend.modules.financeiro.dto.CategoriaFinanceiraDTO;
import com.erpigrejas.backend.modules.financeiro.entity.TipoLancamento;
import com.erpigrejas.backend.modules.financeiro.service.CategoriaFinanceiraService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/financeiro/categorias")
@RequiredArgsConstructor
public class CategoriaFinanceiraController {
    
    private final CategoriaFinanceiraService categoriaService;
    
    @GetMapping
    public List<CategoriaFinanceiraDTO> listar(
            @RequestParam(required = false) TipoLancamento tipo
                                              ) {
        return tipo != null
               ? categoriaService.listarPorTipo(tipo)
               : categoriaService.listarAtivas();
    }
    
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public ResponseEntity<CategoriaFinanceiraDTO> criar(
            @RequestBody CategoriaFinanceiraDTO dto
                                                       ) {
        return ResponseEntity.status(201).body(categoriaService.criar(dto));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TESOUREIRO')")
    public CategoriaFinanceiraDTO atualizar(
            @PathVariable Long id,
            @RequestBody CategoriaFinanceiraDTO dto
                                           ) {
        return categoriaService.atualizar(id, dto);
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> desativar(@PathVariable Long id) {
        categoriaService.desativar(id);
        return ResponseEntity.noContent().build();
    }
}