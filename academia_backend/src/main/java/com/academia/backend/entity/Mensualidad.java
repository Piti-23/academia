package com.academia.backend.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;


@Entity
@Table(
    name = "mensualidades",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_mensualidad_estudiante_periodo",
            columnNames = {
                "estudiante_id",
                "periodo"
            }
        )
    }
)
public class Mensualidad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "estudiante_id",
        nullable = false
    )
    private Estudiante estudiante;

    @Column(
        nullable = false,
        precision = 10,
        scale = 2
    )
    private BigDecimal monto;

    @Column(
        nullable = false,
        length = 20
    )
    private String periodo;

    @Column(
        name = "fecha_vencimiento",
        nullable = false
    )
    private LocalDate fechaVencimiento;

    @Column(
        name = "fecha_pago"
    )
    private LocalDate fechaPago;

    @Column(
        name = "metodo_pago",
        length = 30
    )
    private String metodoPago;

    @Column(
        nullable = false,
        length = 20
    )
    private String estado;

    @Column(
        length = 500
    )
    private String observaciones;


    public Mensualidad() {
    }


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }


    public Estudiante getEstudiante() {
        return estudiante;
    }

    public void setEstudiante(
        Estudiante estudiante
    ) {
        this.estudiante = estudiante;
    }


    public BigDecimal getMonto() {
        return monto;
    }

    public void setMonto(
        BigDecimal monto
    ) {
        this.monto = monto;
    }


    public String getPeriodo() {
        return periodo;
    }

    public void setPeriodo(
        String periodo
    ) {
        this.periodo = periodo;
    }


    public LocalDate getFechaVencimiento() {
        return fechaVencimiento;
    }

    public void setFechaVencimiento(
        LocalDate fechaVencimiento
    ) {
        this.fechaVencimiento =
            fechaVencimiento;
    }


    public LocalDate getFechaPago() {
        return fechaPago;
    }

    public void setFechaPago(
        LocalDate fechaPago
    ) {
        this.fechaPago = fechaPago;
    }


    public String getMetodoPago() {
        return metodoPago;
    }

    public void setMetodoPago(
        String metodoPago
    ) {
        this.metodoPago = metodoPago;
    }


    public String getEstado() {
        return estado;
    }

    public void setEstado(
        String estado
    ) {
        this.estado = estado;
    }


    public String getObservaciones() {
        return observaciones;
    }

    public void setObservaciones(
        String observaciones
    ) {
        this.observaciones =
            observaciones;
    }
}