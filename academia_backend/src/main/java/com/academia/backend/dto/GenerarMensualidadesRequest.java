package com.academia.backend.dto;

public class GenerarMensualidadesRequest {

    private String periodo;


    public GenerarMensualidadesRequest() {
    }


    public String getPeriodo() {
        return periodo;
    }


    public void setPeriodo(
            String periodo
    ) {
        this.periodo = periodo;
    }

}