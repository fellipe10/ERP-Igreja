package com.erpigrejas.backend.modules.auth;

import com.erpigrejas.backend.modules.auth.dto.TrocarSenhaRequest;
import com.erpigrejas.backend.modules.auth.dto.UsuarioRequestDTO;
import com.erpigrejas.backend.modules.auth.dto.UsuarioResponseDTO;
import com.erpigrejas.backend.modules.auth.entity.Usuario;
import com.erpigrejas.backend.modules.auth.entity.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    /** Lista todos os usuários do tenant atual. */
    public List<UsuarioResponseDTO> listar() {
        return usuarioRepository.findAll()
            .stream()
            .map(this::toDTO)
            .toList();
    }

    /** Cria um novo usuário. */
    @Transactional
    public UsuarioResponseDTO criar(final UsuarioRequestDTO dto) {
        if (usuarioRepository.existsByEmail(dto.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Já existe um usuário com este e-mail.");
        }

        if (dto.getSenha() == null || dto.getSenha().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Senha é obrigatória ao criar um usuário.");
        }

        final Usuario usuario = Usuario.builder()
            .nome(dto.getNome())
            .email(dto.getEmail().toLowerCase().trim())
            .senha(passwordEncoder.encode(dto.getSenha()))
            .perfil(dto.getPerfil())
            .ativo(true)
            .build();

        return toDTO(usuarioRepository.save(usuario));
    }

    /** Atualiza dados de um usuário. */
    @Transactional
    public UsuarioResponseDTO atualizar(final Long id, final UsuarioRequestDTO dto) {
        final Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Usuário não encontrado."));

        // Verifica conflito de e-mail com outro usuário
        usuarioRepository.findByEmail(dto.getEmail()).ifPresent(existente -> {
            if (!existente.getId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Este e-mail já está em uso por outro usuário.");
            }
        });

        usuario.setNome(dto.getNome());
        usuario.setEmail(dto.getEmail().toLowerCase().trim());
        usuario.setPerfil(dto.getPerfil());

        // Só atualiza a senha se for informada
        if (dto.getSenha() != null && !dto.getSenha().isBlank()) {
            usuario.setSenha(passwordEncoder.encode(dto.getSenha()));
        }

        return toDTO(usuarioRepository.save(usuario));
    }

    /** Ativa ou inativa um usuário. */
    @Transactional
    public UsuarioResponseDTO toggleAtivo(final Long id) {
        final Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Usuário não encontrado."));

        usuario.setAtivo(!usuario.getAtivo());
        return toDTO(usuarioRepository.save(usuario));
    }

    /**
     * Permite que o próprio usuário troque sua senha, informando a senha atual.
     * O email é obtido do contexto de segurança (token JWT).
     */
    @Transactional
    public void trocarSenha(final String emailLogado, final TrocarSenhaRequest request) {
        final Usuario usuario = usuarioRepository.findByEmail(emailLogado)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                "Usuário não encontrado."));

        if (!passwordEncoder.matches(request.getSenhaAtual(), usuario.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Senha atual incorreta.");
        }

        usuario.setSenha(passwordEncoder.encode(request.getNovaSenha()));
        usuarioRepository.save(usuario);
    }

    private UsuarioResponseDTO toDTO(final Usuario u) {
        return UsuarioResponseDTO.builder()
            .id(u.getId())
            .nome(u.getNome())
            .email(u.getEmail())
            .perfil(u.getPerfil())
            .ativo(u.getAtivo())
            .createdAt(u.getCreatedAt())
            .build();
    }
}
