package com.academia.backend.controller;

import com.academia.backend.entity.Estudiante;
import com.academia.backend.entity.Pago;
import com.academia.backend.repository.EstudianteRepository;
import com.academia.backend.repository.PagoRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PagoRepository pagoRepository;
    private final EstudianteRepository estudianteRepository;

    public PagoController(
            PagoRepository pagoRepository,
            EstudianteRepository estudianteRepository
    ) {
        this.pagoRepository = pagoRepository;
        this.estudianteRepository = estudianteRepository;
    }

    @GetMapping
    public List<Pago> listar() {

        actualizarVencidos();

        return pagoRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pago> buscarPorId(
            @PathVariable Long id
    ) {

        return pagoRepository
                .findById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    @GetMapping("/estudiante/{estudianteId}")
    public List<Pago> listarPorEstudiante(
            @PathVariable Long estudianteId
    ) {

        actualizarVencidos();

        return pagoRepository
                .findByEstudianteId(estudianteId);
    }

    @PostMapping
    public ResponseEntity<?> crear(
            @RequestBody Pago pago
    ) {

        if (
            pago.getEstudiante() == null ||
            pago.getEstudiante().getId() == null
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El estudiante es obligatorio."
                    );
        }

        Estudiante estudiante =
                estudianteRepository
                        .findById(
                                pago.getEstudiante().getId()
                        )
                        .orElse(null);

        if (estudiante == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El estudiante no existe."
                    );
        }

        if (pago.getMonto() == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El monto es obligatorio."
                    );
        }

        if (pago.getFechaVencimiento() == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha de vencimiento es obligatoria."
                    );
        }

        if (
            pago.getPeriodo() == null ||
            pago.getPeriodo().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El período es obligatorio."
                    );
        }

        pago.setEstudiante(estudiante);

        if (
            pago.getEstado() == null ||
            pago.getEstado().isBlank()
        ) {

            pago.setEstado(
                    calcularEstado(pago)
            );
        }

        Pago guardado =
                pagoRepository.save(pago);

        return ResponseEntity.ok(
                guardado
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Pago datos
    ) {

        return pagoRepository
                .findById(id)
                .map(pago -> {

                    if (
                        datos.getEstudiante() != null &&
                        datos.getEstudiante().getId() != null
                    ) {

                        estudianteRepository
                                .findById(
                                        datos.getEstudiante().getId()
                                )
                                .ifPresent(
                                        pago::setEstudiante
                                );
                    }

                    pago.setMonto(
                            datos.getMonto()
                    );

                    pago.setFechaPago(
                            datos.getFechaPago()
                    );

                    pago.setFechaVencimiento(
                            datos.getFechaVencimiento()
                    );

                    pago.setPeriodo(
                            datos.getPeriodo()
                    );

                    pago.setMetodoPago(
                            datos.getMetodoPago()
                    );

                    pago.setObservaciones(
                            datos.getObservaciones()
                    );

                    pago.setEstado(
                            calcularEstado(pago)
                    );

                    Pago actualizado =
                            pagoRepository.save(pago);

                    return ResponseEntity.ok(
                            actualizado
                    );
                })
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    private String calcularEstado(
            Pago pago
    ) {

        if (pago.getFechaPago() != null) {
            return "PAGADO";
        }

        if (
            pago.getFechaVencimiento()
                    .isBefore(LocalDate.now())
        ) {
            return "VENCIDO";
        }

        return "PENDIENTE";
    }

    private void actualizarVencidos() {

        List<Pago> pagos =
                pagoRepository.findAll();

        for (Pago pago : pagos) {

            String nuevoEstado =
                    calcularEstado(pago);

            if (
                !nuevoEstado.equals(
                        pago.getEstado()
                )
            ) {

                pago.setEstado(
                        nuevoEstado
                );

                pagoRepository.save(
                        pago
                );
            }
        }
    }
}