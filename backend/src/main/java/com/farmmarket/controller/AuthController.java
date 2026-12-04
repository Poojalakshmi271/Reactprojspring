package com.farmmarket.controller;

import com.farmmarket.dto.AuthDtos.*;
import com.farmmarket.entity.Role;
import com.farmmarket.entity.User;
import com.farmmarket.repository.UserRepository;
import com.farmmarket.security.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest r) {
        if (userRepo.existsByEmail(r.email()))
            throw new IllegalArgumentException("Email already registered");

        User u = new User();
        u.setName(r.name());
        u.setEmail(r.email());
        u.setPassword(encoder.encode(r.password()));
        u.setPhone(r.phone());
        u.setVillage(r.village());
        u.setRole("FARMER".equalsIgnoreCase(r.role()) ? Role.FARMER : Role.BUYER); // ADMIN can't self-register
        userRepo.save(u);

        return ResponseEntity.ok(new AuthResponse(
                jwtUtil.generate(u.getEmail(), u.getRole().name()), u.getRole().name(), u.getName(), u.getId()));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest r) {
        User u = userRepo.findByEmail(r.email())
                .filter(x -> encoder.matches(r.password(), x.getPassword()))
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

        return ResponseEntity.ok(new AuthResponse(
                jwtUtil.generate(u.getEmail(), u.getRole().name()), u.getRole().name(), u.getName(), u.getId()));
    }
}
