package com.academia.backend.security;

import com.academia.backend.service.UsuarioService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;

import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;


@Component
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {


    private final JwtService jwtService;

    private final UsuarioService usuarioService;


    public JwtAuthenticationFilter(
            JwtService jwtService,
            UsuarioService usuarioService
    ) {

        this.jwtService =
                jwtService;

        this.usuarioService =
                usuarioService;
    }


    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    )
            throws ServletException,
            IOException {


        // =====================================================
        // LEER HEADER AUTHORIZATION
        // =====================================================

        String authorizationHeader =
                request.getHeader(
                        "Authorization"
                );


        // Si no hay token Bearer,
        // dejamos continuar la petición.
        if (
                authorizationHeader == null ||
                !authorizationHeader.startsWith(
                        "Bearer "
                )
        ) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }


        // =====================================================
        // EXTRAER TOKEN
        // =====================================================

        String token =
                authorizationHeader
                        .substring(7);


        String email;


        try {

            email =
                    jwtService
                            .extraerEmail(
                                    token
                            );

        } catch (Exception e) {

            /*
             * Token incorrecto, vencido
             * o manipulado.
             *
             * No autenticamos al usuario.
             */
            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }


        // =====================================================
        // VALIDAR QUE TODAVÍA NO EXISTA AUTENTICACIÓN
        // =====================================================

        if (
                email != null &&
                SecurityContextHolder
                        .getContext()
                        .getAuthentication() == null
        ) {


            UserDetails userDetails;


            try {

                userDetails =
                        usuarioService
                                .loadUserByUsername(
                                        email
                                );

            } catch (Exception e) {

                filterChain.doFilter(
                        request,
                        response
                );

                return;
            }


            // =================================================
            // VALIDAR JWT
            // =================================================

            if (
                    jwtService
                            .esTokenValido(
                                    token,
                                    userDetails
                            )
            ) {


                UsernamePasswordAuthenticationToken authenticationToken =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );


                authenticationToken.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(
                                        request
                                )
                );


                SecurityContextHolder
                        .getContext()
                        .setAuthentication(
                                authenticationToken
                        );
            }
        }


        // =====================================================
        // CONTINUAR CADENA
        // =====================================================

        filterChain.doFilter(
                request,
                response
        );
    }

}