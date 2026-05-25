package com.erpigrejas.backend.modules.membro.controller;

import com.erpigrejas.backend.modules.membro.dto.*;
import com.erpigrejas.backend.modules.membro.entity.StatusMembro;
import com.erpigrejas.backend.modules.membro.service.MembroService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/membros")
@RequiredArgsConstructor
public class MembroController {

    private final MembroService membroService;

    /** Listagem paginada com filtros opcionais. */
    @GetMapping
    public Page<MembroResumoDTO> listar(
        @RequestParam(required = false) String nome,
        @RequestParam(required = false) StatusMembro status,
        @RequestParam(required = false) String cidade,
        @RequestParam(defaultValue = "0")    int page,
        @RequestParam(defaultValue = "20")   int size,
        @RequestParam(defaultValue = "nome") String sort
    ) {
        return membroService.listar(nome, status, cidade,
            PageRequest.of(page, size, Sort.by(sort)));
    }

    /** Detalhe completo de um membro. */
    @GetMapping("/{id}")
    public MembroResponseDTO buscarPorId(@PathVariable Long id) {
        return membroService.buscarPorId(id);
    }

    /** Família (dependentes) de um membro. */
    @GetMapping("/{id}/familia")
    public List<MembroResumoDTO> familia(@PathVariable Long id) {
        return membroService.buscarFamilia(id);
    }

    /** Contadores por status — útil para o dashboard. */
    @GetMapping("/contadores")
    public Map<String, Long> contadores() {
        return membroService.contadores();
    }

    /** Cria novo membro. */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','SECRETARIA')")
    public ResponseEntity<MembroResponseDTO> criar(
        @Valid @RequestBody MembroRequestDTO dto,
        Authentication auth
    ) {
        String criadoPor = auth != null ? auth.getName() : "sistema";
        return ResponseEntity.status(201).body(membroService.criar(dto, criadoPor));
    }

    /** Atualiza dados de um membro. */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR','SECRETARIA')")
    public MembroResponseDTO atualizar(
        @PathVariable Long id,
        @Valid @RequestBody MembroRequestDTO dto
    ) {
        return membroService.atualizar(id, dto);
    }

    /** Inativa um membro com motivo. */
    @PatchMapping("/{id}/inativar")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR')")
    public MembroResponseDTO inativar(
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        return membroService.inativar(id, body.get("motivo"));
    }

    /** Registra transferência para outra igreja. */
    @PatchMapping("/{id}/transferir")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR')")
    public MembroResponseDTO transferir(
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        return membroService.transferir(id, body.get("igrejaDestino"));
    }

    /** Reativa um membro inativo ou transferido. */
    @PatchMapping("/{id}/reativar")
    @PreAuthorize("hasAnyRole('ADMIN','PASTOR')")
    public MembroResponseDTO reativar(@PathVariable Long id) {
        return membroService.reativar(id);
    }
}
