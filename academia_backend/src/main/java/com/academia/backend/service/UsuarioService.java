package com.academia.backend.service;

import com.academia.backend.entity.Usuario;
import com.academia.backend.repository.UsuarioRepository;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;

import java.util.Optional;


@Service
public class UsuarioService
        implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    private final PasswordEncoder passwordEncoder;


    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {

        this.usuarioRepository =
                usuarioRepository;

        this.passwordEncoder =
                passwordEncoder;
    }


    // =========================================================
    // BUSCAR POR EMAIL
    // =========================================================

    public Optional<Usuario> buscarPorEmail(
            String email
    ) {

        if (email == null) {

            return Optional.empty();
        }


        return usuarioRepository
                .findByEmail(
                        email
                                .trim()
                                .toLowerCase()
                );
    }


    // =========================================================
    // REGISTRAR USUARIO
    // =========================================================

    public Usuario registrar(
            Usuario usuario
    ) {

        if (
                usuario.getNombres() == null ||
                usuario.getNombres().isBlank()
        ) {

            throw new IllegalArgumentException(
                    "Los nombres son obligatorios."
            );
        }


        if (
                usuario.getEmail() == null ||
                usuario.getEmail().isBlank()
        ) {

            throw new IllegalArgumentException(
                    "El correo es obligatorio."
            );
        }


        if (
                usuario.getPassword() == null ||
                usuario.getPassword().isBlank()
        ) {

            throw new IllegalArgumentException(
                    "La contraseña es obligatoria."
            );
        }


        String email =
                usuario
                        .getEmail()
                        .trim()
                        .toLowerCase();


        if (
                usuarioRepository.existsByEmail(
                        email
                )
        ) {

            throw new IllegalArgumentException(
                    "El correo ya está registrado."
            );
        }


        usuario.setNombres(
                usuario
                        .getNombres()
                        .trim()
        );


        usuario.setEmail(
                email
        );


        usuario.setPassword(
                passwordEncoder.encode(
                        usuario.getPassword()
                )
        );


        if (
                usuario.getRol() == null ||
                usuario.getRol().isBlank()
        ) {

            usuario.setRol(
                    "ADMIN"
            );

        } else {

            usuario.setRol(
                    usuario
                            .getRol()
                            .trim()
                            .toUpperCase()
            );
        }


        if (
                usuario.getEstado() == null
        ) {

            usuario.setEstado(
                    true
            );
        }


        return usuarioRepository.save(
                usuario
        );
    }


    // =========================================================
    // SPRING SECURITY
    // =========================================================

    @Override
    public UserDetails loadUserByUsername(
            String email
    )
            throws UsernameNotFoundException {

        Usuario usuario =
                usuarioRepository
                        .findByEmail(
                                email
                                        .trim()
                                        .toLowerCase()
                        )
                        .orElseThrow(
                                () ->
                                        new UsernameNotFoundException(
                                                "Usuario no encontrado."
                                        )
                        );


        if (
                !Boolean.TRUE.equals(
                        usuario.getEstado()
                )
        ) {

            throw new UsernameNotFoundException(
                    "El usuario está desactivado."
            );
        }


        return User
                .withUsername(
                        usuario.getEmail()
                )
                .password(
                        usuario.getPassword()
                )
                .roles(
                        usuario.getRol()
                )
                .build();
    }

}