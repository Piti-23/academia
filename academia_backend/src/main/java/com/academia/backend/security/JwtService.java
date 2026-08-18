package com.academia.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;

import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;

import java.nio.charset.StandardCharsets;

import java.util.Date;


@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;


    @Value("${jwt.expiration-ms}")
    private long expirationMs;


    // =========================================================
    // GENERAR TOKEN
    // =========================================================

    public String generarToken(
            UserDetails userDetails
    ) {

        Date ahora =
                new Date();


        Date expiracion =
                new Date(
                        ahora.getTime() +
                        expirationMs
                );


        return Jwts
                .builder()

                .subject(
                        userDetails.getUsername()
                )

                .issuedAt(
                        ahora
                )

                .expiration(
                        expiracion
                )

                .signWith(
                        obtenerClave()
                )

                .compact();
    }


    // =========================================================
    // EXTRAER EMAIL
    // =========================================================

    public String extraerEmail(
            String token
    ) {

        return extraerClaims(
                token
        )
                .getSubject();
    }


    // =========================================================
    // VALIDAR TOKEN
    // =========================================================

    public boolean esTokenValido(
            String token,
            UserDetails userDetails
    ) {

        String email =
                extraerEmail(
                        token
                );


        return (
                email.equals(
                        userDetails.getUsername()
                ) &&
                !estaExpirado(
                        token
                )
        );
    }


    // =========================================================
    // TOKEN EXPIRADO
    // =========================================================

    private boolean estaExpirado(
            String token
    ) {

        Date expiracion =
                extraerClaims(
                        token
                )
                        .getExpiration();


        return expiracion.before(
                new Date()
        );
    }


    // =========================================================
    // LEER CLAIMS
    // =========================================================

    private Claims extraerClaims(
            String token
    ) {

        return Jwts
                .parser()

                .verifyWith(
                        obtenerClave()
                )

                .build()

                .parseSignedClaims(
                        token
                )

                .getPayload();
    }


    // =========================================================
    // CLAVE
    // =========================================================

    private SecretKey obtenerClave() {

        return Keys.hmacShaKeyFor(
                secret.getBytes(
                        StandardCharsets.UTF_8
                )
        );
    }

}