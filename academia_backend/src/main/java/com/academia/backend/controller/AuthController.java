package com.academia.backend.controller;

import com.academia.backend.dto.LoginRequest;
import com.academia.backend.dto.LoginResponse;

import com.academia.backend.entity.Usuario;

import com.academia.backend.repository.UsuarioRepository;

import com.academia.backend.security.JwtService;

import com.academia.backend.service.UsuarioService;

import org.springframework.http.ResponseEntity;

import org.springframework.security.authentication.AuthenticationManager;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.Authentication;

import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    private final UsuarioRepository usuarioRepository;

    private final AuthenticationManager authenticationManager;

    private final JwtService jwtService;


    public AuthController(
            UsuarioService usuarioService,
            UsuarioRepository usuarioRepository,
            AuthenticationManager authenticationManager,
            JwtService jwtService
    ) {

        this.usuarioService =
                usuarioService;

        this.usuarioRepository =
                usuarioRepository;

        this.authenticationManager =
                authenticationManager;

        this.jwtService =
                jwtService;
    }


    // =========================================================
    // REGISTRAR USUARIO
    // =========================================================

    @PostMapping("/registro")
    public ResponseEntity<?> registrar(
            @RequestBody Usuario usuario
    ) {

        try {

            Usuario guardado =
                    usuarioService.registrar(
                            usuario
                    );


            /*
             * Nunca devolvemos la contraseña
             * cifrada al frontend.
             */
            guardado.setPassword(
                    null
            );


            return ResponseEntity.ok(
                    guardado
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );
        }
    }


    // =========================================================
    // LOGIN
    // =========================================================

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request
    ) {

        // -----------------------------------------------------
        // VALIDACIONES BÁSICAS
        // -----------------------------------------------------

        if (
                request.getEmail() == null ||
                request.getEmail().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El correo es obligatorio."
                    );
        }


        if (
                request.getPassword() == null ||
                request.getPassword().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La contraseña es obligatoria."
                    );
        }


        String email =
                request
                        .getEmail()
                        .trim()
                        .toLowerCase();


        // -----------------------------------------------------
        // AUTENTICAR CON SPRING SECURITY
        // -----------------------------------------------------

        Authentication authentication;


        try {

            authentication =
                    authenticationManager
                            .authenticate(
                                    new UsernamePasswordAuthenticationToken(
                                            email,
                                            request.getPassword()
                                    )
                            );

        } catch (Exception e) {

            return ResponseEntity
                    .status(401)
                    .body(
                            "Correo o contraseña incorrectos."
                    );
        }


        // -----------------------------------------------------
        // OBTENER USERDETAILS
        // -----------------------------------------------------

        UserDetails userDetails =
                (UserDetails)
                        authentication
                                .getPrincipal();


        // -----------------------------------------------------
        // GENERAR JWT
        // -----------------------------------------------------

        String token =
                jwtService
                        .generarToken(
                                userDetails
                        );


        // -----------------------------------------------------
        // RECUPERAR USUARIO REAL
        // -----------------------------------------------------

        Usuario usuario =
                usuarioRepository
                        .findByEmail(
                                email
                        )
                        .orElse(null);


        if (usuario == null) {

            return ResponseEntity
                    .status(401)
                    .body(
                            "Usuario no encontrado."
                    );
        }


        // -----------------------------------------------------
        // VALIDAR ESTADO
        // -----------------------------------------------------

        if (
                !Boolean.TRUE.equals(
                        usuario.getEstado()
                )
        ) {

            return ResponseEntity
                    .status(403)
                    .body(
                            "El usuario está desactivado."
                    );
        }


        // -----------------------------------------------------
        // RESPUESTA
        // -----------------------------------------------------

        LoginResponse respuesta =
                new LoginResponse(
                        token,
                        usuario.getNombres(),
                        usuario.getEmail(),
                        usuario.getRol()
                );


        return ResponseEntity.ok(
                respuesta
        );
    }

}