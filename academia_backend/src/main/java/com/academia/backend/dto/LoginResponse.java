package com.academia.backend.dto;


public class LoginResponse {

    private String token;

    private String nombres;

    private String email;

    private String rol;


    public LoginResponse() {
    }


    public LoginResponse(
            String token,
            String nombres,
            String email,
            String rol
    ) {

        this.token = token;

        this.nombres = nombres;

        this.email = email;

        this.rol = rol;
    }


    public String getToken() {
        return token;
    }

    public void setToken(
            String token
    ) {
        this.token = token;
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


    public String getRol() {
        return rol;
    }

    public void setRol(
            String rol
    ) {
        this.rol = rol;
    }

}