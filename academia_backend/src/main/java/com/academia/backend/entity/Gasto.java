package com.academia.backend.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;


@Entity
@Table(name = "gastos")
public class Gasto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Column(
            nullable = false
    )
    private LocalDate fecha;


    @Column(
            nullable = false,
            length = 150
    )
    private String concepto;


    @Column(
            nullable = false,
            length = 50
    )
    private String categoria;


    @Column(
            nullable = false,
            precision = 10,
            scale = 2
    )
    private BigDecimal monto;


    @Column(
            name = "metodo_pago",
            length = 50
    )
    private String metodoPago;


    @Column(
            length = 500
    )
    private String observaciones;


    public Gasto() {
    }


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }


    public LocalDate getFecha() {
        return fecha;
    }

    public void setFecha(
            LocalDate fecha
    ) {
        this.fecha = fecha;
    }


    public String getConcepto() {
        return concepto;
    }

    public void setConcepto(
            String concepto
    ) {
        this.concepto = concepto;
    }


    public String getCategoria() {
        return categoria;
    }

    public void setCategoria(
            String categoria
    ) {
        this.categoria = categoria;
    }


    public BigDecimal getMonto() {
        return monto;
    }

    public void setMonto(
            BigDecimal monto
    ) {
        this.monto = monto;
    }


    public String getMetodoPago() {
        return metodoPago;
    }

    public void setMetodoPago(
            String metodoPago
    ) {
        this.metodoPago = metodoPago;
    }


    public String getObservaciones() {
        return observaciones;
    }

    public void setObservaciones(
            String observaciones
    ) {
        this.observaciones = observaciones;
    }

}