package com.erpigrejas.backend.modules.auth;

import com.erpigrejas.backend.modules.auth.dto.TrocarSenhaRequest;
import com.erpigrejas.backend.modules.auth.dto.UsuarioRequestDTO;
import com.erpigrejas.backend.modules.auth.dto.UsuarioResponseDTO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService usuarioService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UsuarioResponseDTO> listar() {
        return usuarioService.listar();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UsuarioResponseDTO> criar(@Valid @RequestBody final UsuarioRequestDTO dto) {
        return ResponseEntity.status(201).body(usuarioService.criar(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UsuarioResponseDTO atualizar(
        @PathVariable final Long id,
        @Valid @RequestBody final UsuarioRequestDTO dto
    ) {
        return usuarioService.atualizar(id, dto);
    }

    @PatchMapping("/{id}/toggle-ativo")
    @PreAuthorize("hasRole('ADMIN')")
    public UsuarioResponseDTO toggleAtivo(@PathVariable final Long id) {
        return usuarioService.toggleAtivo(id);
    }

    /**
     * Troca a senha do próprio usuário logado.
     * Acessível a qualquer perfil autenticado (MEMBRO, VOLUNTARIO, etc.).
     */
    @PutMapping("/minha-senha")
    public ResponseEntity<Void> trocarSenha(
        @Valid @RequestBody final TrocarSenhaRequest request,
        final Authentication authentication
    ) {
        usuarioService.trocarSenha(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }
}
