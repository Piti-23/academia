package com.academia.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "usuarios",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_usuario_email",
                        columnNames = "email"
                )
        }
)
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Column(
            nullable = false,
            length = 100
    )
    private String nombres;


    @Column(
            nullable = false,
            unique = true,
            length = 150
    )
    private String email;


    @Column(
            nullable = false
    )
    private String password;


    @Column(
            nullable = false,
            length = 30
    )
    private String rol;


    @Column(
            nullable = false
    )
    private Boolean estado = true;


    public Usuario() {
    }


    public Long getId() {
        return id;
    }

    public void setId(
            Long id
    ) {
        this.id = id;
    }


    public String getNombres() {
        return nombres;
    }

    public void setNombres(
            String nombres
    ) {
        this.nombres = nombres;
    }


    public String getEmail() {
        return email;
    }

    public void setEmail(
            String email
    ) {
        this.email = email;
    }


    public String getPassword() {
        return password;
    }

    public void setPassword(
            String password
    ) {
        this.password = password;
    }


    public String getRol() {
        return rol;
    }

    public void setRol(
            String rol
    ) {
        this.rol = rol;
    }


    public Boolean getEstado() {
        return estado;
    }

    public void setEstado(
            Boolean estado
    ) {
        this.estado = estado;
    }

}