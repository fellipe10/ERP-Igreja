package com.erpigrejas.backend.modules.auth.entity.repository;

import com.erpigrejas.backend.modules.auth.entity.SuperAdmin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SuperAdminRepository extends JpaRepository<SuperAdmin, Long> {
    Optional<SuperAdmin> findByEmail(String email);
}