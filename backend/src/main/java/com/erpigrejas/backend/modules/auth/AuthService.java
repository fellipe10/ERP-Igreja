package com.erpigrejas.backend.modules.auth;

import com.erpigrejas.backend.config.JwtUtil;
import com.erpigrejas.backend.config.TenantContext;
import com.erpigrejas.backend.modules.auth.dto.AuthResponse;
import com.erpigrejas.backend.modules.auth.dto.ForgotPasswordRequest;
import com.erpigrejas.backend.modules.auth.dto.LoginRequest;
import com.erpigrejas.backend.modules.auth.dto.ResetPasswordRequest;
import com.erpigrejas.backend.modules.auth.entity.SuperAdmin;
import com.erpigrejas.backend.modules.auth.entity.Usuario;
import com.erpigrejas.backend.modules.auth.entity.repository.SuperAdminRepository;
import com.erpigrejas.backend.modules.auth.entity.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private SuperAdminRepository superAdminRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Login de usuário da igreja
    @Transactional(readOnly = true)
    public AuthResponse loginTenant(LoginRequest request) {
        String schema = TenantContext.getTenant();

        Usuario usuario = usuarioRepository.findByEmail(request.getEmail())
                                           .orElseThrow(() -> new RuntimeException("Credenciais inválidas"));

        if (!usuario.getAtivo()) {
            throw new RuntimeException("Usuário inativo");
        }

        if (!passwordEncoder.matches(request.getSenha(), usuario.getSenha())) {
            throw new RuntimeException("Credenciais inválidas");
        }

        String accessToken  = jwtUtil.generateToken(
                usuario.getEmail(), usuario.getPerfil().name(), schema);
        String refreshToken = jwtUtil.generateRefreshToken(usuario.getEmail());

        return AuthResponse.builder()
                           .accessToken(accessToken)
                           .refreshToken(refreshToken)
                           .email(usuario.getEmail())
                           .nome(usuario.getNome())
                           .perfil(usuario.getPerfil().name())
                           .tenant(schema)
                           .build();
    }

    // Login do super admin
    public AuthResponse loginSuperAdmin(LoginRequest request) {
        SuperAdmin admin = superAdminRepository.findByEmail(request.getEmail())
                                               .orElseThrow(() -> new RuntimeException("Credenciais inválidas"));

        if (!admin.getAtivo()) {
            throw new RuntimeException("Super admin inativo");
        }

        if (!passwordEncoder.matches(request.getSenha(), admin.getSenha())) {
            throw new RuntimeException("Credenciais inválidas");
        }

        String accessToken  = jwtUtil.generateToken(
                admin.getEmail(), "SUPER_ADMIN", "public");
        String refreshToken = jwtUtil.generateRefreshToken(admin.getEmail());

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
    public AuthResponse refresh(String refreshToken) {
        if (!jwtUtil.isTokenValid(refreshToken)) {
            throw new RuntimeException("Refresh token inválido ou expirado");
        }

        String email  = jwtUtil.extractEmail(refreshToken);
        String tenant = TenantContext.getTenant();

        return usuarioRepository.findByEmail(email).map(u -> {
            String newAccess  = jwtUtil.generateToken(email, u.getPerfil().name(), tenant);
            String newRefresh = jwtUtil.generateRefreshToken(email);
            return AuthResponse.builder()
                               .accessToken(newAccess)
                               .refreshToken(newRefresh)
                               .email(email)
                               .nome(u.getNome())
                               .perfil(u.getPerfil().name())
                               .tenant(tenant)
                               .build();
        }).orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    // Solicita redefinição de senha — nunca revela se o e-mail existe
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        usuarioRepository.findByEmail(request.getEmail()).ifPresent(usuario -> {
            if (Boolean.TRUE.equals(usuario.getAtivo())) {
                String token = UUID.randomUUID().toString().replace("-", "");
                usuario.setResetToken(token);
                usuario.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
                usuarioRepository.save(usuario);
                // TODO: enviar e-mail com link contendo o token
                // Exemplo: https://app.erpigrejas.com/{slug}/redefinir-senha?token={token}
            }
        });
    }

    // Redefine a senha usando o token
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        Usuario usuario = usuarioRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new RuntimeException("Token inválido ou já utilizado"));

        if (usuario.getResetTokenExpiry() == null ||
                usuario.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expirado");
        }

        usuario.setSenha(passwordEncoder.encode(request.getNovaSenha()));
        usuario.setResetToken(null);
        usuario.setResetTokenExpiry(null);
        usuarioRepository.save(usuario);
    }
}
