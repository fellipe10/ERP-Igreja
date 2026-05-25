package com.erpigrejas.backend.modules.auth;

import com.erpigrejas.backend.config.EmailService;
import com.erpigrejas.backend.config.JwtUtil;
import com.erpigrejas.backend.config.TenantContext;
import com.erpigrejas.backend.modules.auth.dto.AuthResponse;
import com.erpigrejas.backend.modules.auth.dto.ForgotPasswordRequest;
import com.erpigrejas.backend.modules.auth.dto.LoginRequest;
import com.erpigrejas.backend.modules.auth.dto.RegisterRequest;
import com.erpigrejas.backend.modules.auth.dto.ResetPasswordRequest;
import com.erpigrejas.backend.modules.auth.entity.Perfil;
import com.erpigrejas.backend.modules.auth.entity.SuperAdmin;
import com.erpigrejas.backend.modules.auth.entity.Usuario;
import com.erpigrejas.backend.modules.auth.entity.repository.SuperAdminRepository;
import com.erpigrejas.backend.modules.auth.entity.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final SuperAdminRepository superAdminRepository;
    private final JwtUtil jwtUtil;
    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    /**
     * Busca o nome de exibição da igreja a partir do schema name.
     * Retorna o schema name como fallback caso não encontre.
     */
    private String resolverNomeTenant(final String schema) {
        try {
            return jdbcTemplate.queryForObject(
                "SELECT name FROM public.tenants WHERE schema_name = ?",
                String.class, schema
            );
        } catch (EmptyResultDataAccessException e) {
            log.debug("Tenant não encontrado pelo schema '{}', usando fallback.", schema);
            return schema; // fallback: retorna o schema name se a igreja não for encontrada
        }
    }

    // Auto-cadastro público — vira MEMBRO automaticamente
    @Transactional
    public AuthResponse register(final RegisterRequest request) {
        final String schema = TenantContext.getTenant();

        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Já existe uma conta com este e-mail.");
        }

        final Usuario usuario = Usuario.builder()
            .nome(request.getNome())
            .email(request.getEmail().toLowerCase().trim())
            .senha(passwordEncoder.encode(request.getSenha()))
            .perfil(Perfil.MEMBRO)
            .ativo(true)
            .build();

        usuarioRepository.save(usuario);

        final String accessToken  = jwtUtil.generateToken(usuario.getEmail(), usuario.getPerfil().name(), schema);
        final String refreshToken = jwtUtil.generateRefreshToken(usuario.getEmail());

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .email(usuario.getEmail())
            .nome(usuario.getNome())
            .perfil(usuario.getPerfil().name())
            .tenant(resolverNomeTenant(schema))
            .build();
    }

    // Login de usuário da igreja
    @Transactional(readOnly = true)
    public AuthResponse loginTenant(final LoginRequest request) {
        final String schema = TenantContext.getTenant();

        final Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                                           .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas"));

        if (!usuario.getAtivo()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário inativo");
        }

        if (!passwordEncoder.matches(request.getSenha(), usuario.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas");
        }

        final String accessToken  = jwtUtil.generateToken(
                usuario.getEmail(), usuario.getPerfil().name(), schema);
        final String refreshToken = jwtUtil.generateRefreshToken(usuario.getEmail());

        return AuthResponse.builder()
                           .accessToken(accessToken)
                           .refreshToken(refreshToken)
                           .email(usuario.getEmail())
                           .nome(usuario.getNome())
                           .perfil(usuario.getPerfil().name())
                           .tenant(resolverNomeTenant(schema))
                           .build();
    }

    // Login do super admin
    public AuthResponse loginSuperAdmin(final LoginRequest request) {
        final SuperAdmin admin = superAdminRepository.findByEmail(request.getEmail())
                                               .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas"));

        if (!admin.getAtivo()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Super admin inativo");
        }

        if (!passwordEncoder.matches(request.getSenha(), admin.getSenha())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciais inválidas");
        }

        final String accessToken  = jwtUtil.generateToken(
                admin.getEmail(), "SUPER_ADMIN", "public");
        final String refreshToken = jwtUtil.generateRefreshToken(admin.getEmail());

        return AuthResponse.builder()
                           .accessToken(accessToken)
                           .refreshToken(refreshToken)
                           .email(admin.getEmail())
                           .nome(admin.getNome())
                           .perfil("SUPER_ADMIN")
                           .tenant("public")
                           .build();
    }

    // Refresh token
    @Transactional(readOnly = true)
    public AuthResponse refresh(final String refreshToken) {
        if (!jwtUtil.isTokenValid(refreshToken)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token inválido ou expirado");
        }

        final String email  = jwtUtil.extractEmail(refreshToken);
        final String tenant = TenantContext.getTenant();

        return usuarioRepository.findByEmail(email).map(u -> {
            final String newAccess  = jwtUtil.generateToken(email, u.getPerfil().name(), tenant);
            final String newRefresh = jwtUtil.generateRefreshToken(email);
            return AuthResponse.builder()
                               .accessToken(newAccess)
                               .refreshToken(newRefresh)
                               .email(email)
                               .nome(u.getNome())
                               .perfil(u.getPerfil().name())
                               .tenant(resolverNomeTenant(tenant))
                               .build();
        }).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    // Solicita redefinição de senha — nunca revela se o e-mail existe
    @Transactional
    public void forgotPassword(final ForgotPasswordRequest request) {
        final String schema = TenantContext.getTenant();

        usuarioRepository.findByEmail(request.getEmail()).ifPresent(usuario -> {
            if (Boolean.TRUE.equals(usuario.getAtivo())) {
                final String token = UUID.randomUUID().toString().replace("-", "");
                usuario.setResetToken(token);
                usuario.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
                usuarioRepository.save(usuario);

                // Busca o slug da igreja para montar o link com subdomínio correto
                final String slug = resolverSlugTenant(schema);
                emailService.enviarEmailRedefinicaoSenha(
                    usuario.getEmail(),
                    usuario.getNome(),
                    token,
                    slug
                );
            }
        });
    }

    /**
     * Busca o slug (subdomínio) da igreja a partir do schema name.
     * Retorna "app" como fallback.
     */
    private String resolverSlugTenant(final String schema) {
        try {
            return jdbcTemplate.queryForObject(
                "SELECT slug FROM public.tenants WHERE schema_name = ?",
                String.class, schema
            );
        } catch (EmptyResultDataAccessException e) {
            log.debug("Slug não encontrado para o schema '{}', usando fallback 'app'.", schema);
            return "app";
        }
    }

    // Redefine a senha usando o token
    @Transactional
    public void resetPassword(final ResetPasswordRequest request) {
        final Usuario usuario = usuarioRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token inválido ou já utilizado"));

        if (usuario.getResetTokenExpiry() == null ||
                usuario.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token expirado");
        }

        usuario.setSenha(passwordEncoder.encode(request.getNovaSenha()));
        usuario.setResetToken(null);
        usuario.setResetTokenExpiry(null);
        usuarioRepository.save(usuario);
    }
}
