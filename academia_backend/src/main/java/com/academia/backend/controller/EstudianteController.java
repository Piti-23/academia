package com.academia.backend.controller;

import com.academia.backend.entity.Apoderado;
import com.academia.backend.entity.Categoria;
import com.academia.backend.entity.Estudiante;

import com.academia.backend.repository.ApoderadoRepository;
import com.academia.backend.repository.CategoriaRepository;
import com.academia.backend.repository.EstudianteRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/estudiantes")
public class EstudianteController {

    private final EstudianteRepository estudianteRepository;
    private final CategoriaRepository categoriaRepository;
    private final ApoderadoRepository apoderadoRepository;


    public EstudianteController(
            EstudianteRepository estudianteRepository,
            CategoriaRepository categoriaRepository,
            ApoderadoRepository apoderadoRepository
    ) {

        this.estudianteRepository =
                estudianteRepository;

        this.categoriaRepository =
                categoriaRepository;

        this.apoderadoRepository =
                apoderadoRepository;
    }


    // =====================================================
    // LISTAR ESTUDIANTES
    // =====================================================

    @GetMapping
    public List<Estudiante> listar() {

        return estudianteRepository.findAll();
    }


    // =====================================================
    // BUSCAR ESTUDIANTE POR ID
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<Estudiante> buscar(
            @PathVariable Long id
    ) {

        return estudianteRepository
                .findById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }


    // =====================================================
    // CREAR ESTUDIANTE
    // =====================================================

    @PostMapping
    public ResponseEntity<?> crear(
            @RequestBody Estudiante estudiante
    ) {

        // -------------------------------------------------
        // Validar DNI duplicado
        // -------------------------------------------------

        if (
                estudiante.getDni() != null &&
                !estudiante.getDni().isBlank() &&
                estudianteRepository
                        .findByDni(estudiante.getDni())
                        .isPresent()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El DNI ya está registrado."
                    );
        }


        // -------------------------------------------------
        // Validar datos económicos si está ACTIVO
        // -------------------------------------------------

        if (Boolean.TRUE.equals(estudiante.getEstado())) {

            if (
                    estudiante.getMontoMensual() == null ||
                    estudiante.getMontoMensual().signum() <= 0
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Para activar al estudiante debe registrar un monto mensual válido."
                        );
            }


            if (
                    estudiante.getDiaPago() == null ||
                    estudiante.getDiaPago() < 1 ||
                    estudiante.getDiaPago() > 31
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Para activar al estudiante debe registrar un día de pago válido entre 1 y 31."
                        );
            }
        }


        // -------------------------------------------------
        // Buscar categoría
        // -------------------------------------------------

        if (
                estudiante.getCategoria() != null &&
                estudiante.getCategoria().getId() != null
        ) {

            Categoria categoria =
                    categoriaRepository
                            .findById(
                                    estudiante
                                            .getCategoria()
                                            .getId()
                            )
                            .orElse(null);


            if (categoria == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "La categoría no existe."
                        );
            }


            estudiante.setCategoria(
                    categoria
            );

        } else {

            estudiante.setCategoria(
                    null
            );
        }


        // -------------------------------------------------
        // Buscar apoderado
        // -------------------------------------------------

        if (
                estudiante.getApoderado() != null &&
                estudiante.getApoderado().getId() != null
        ) {

            Apoderado apoderado =
                    apoderadoRepository
                            .findById(
                                    estudiante
                                            .getApoderado()
                                            .getId()
                            )
                            .orElse(null);


            if (apoderado == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "El apoderado no existe."
                        );
            }


            estudiante.setApoderado(
                    apoderado
            );

        } else {

            estudiante.setApoderado(
                    null
            );
        }


        Estudiante guardado =
                estudianteRepository
                        .save(estudiante);


        return ResponseEntity.ok(
                guardado
        );
    }


    // =====================================================
    // ACTUALIZAR ESTUDIANTE
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Estudiante datos
    ) {

        Estudiante estudiante =
                estudianteRepository
                        .findById(id)
                        .orElse(null);


        if (estudiante == null) {

            return ResponseEntity
                    .notFound()
                    .build();
        }


        // -------------------------------------------------
        // VALIDAR MONTO Y DÍA SI QUEDARÁ ACTIVO
        // -------------------------------------------------

        if (Boolean.TRUE.equals(datos.getEstado())) {

            if (
                    datos.getMontoMensual() == null ||
                    datos.getMontoMensual().signum() <= 0
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Para activar al estudiante debe registrar un monto mensual válido."
                        );
            }


            if (
                    datos.getDiaPago() == null ||
                    datos.getDiaPago() < 1 ||
                    datos.getDiaPago() > 31
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "Para activar al estudiante debe registrar un día de pago válido entre 1 y 31."
                        );
            }
        }


        // -------------------------------------------------
        // VALIDAR DNI DUPLICADO
        // -------------------------------------------------

        if (
                datos.getDni() != null &&
                !datos.getDni().isBlank()
        ) {

            Estudiante estudianteConDni =
                    estudianteRepository
                            .findByDni(datos.getDni())
                            .orElse(null);


            if (
                    estudianteConDni != null &&
                    !estudianteConDni
                            .getId()
                            .equals(id)
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "El DNI ya está registrado."
                        );
            }
        }


        // -------------------------------------------------
        // ACTUALIZAR DATOS GENERALES
        // -------------------------------------------------

        estudiante.setNombres(
                datos.getNombres()
        );

        estudiante.setApellidos(
                datos.getApellidos()
        );

        estudiante.setDni(
                datos.getDni()
        );

        estudiante.setFechaNacimiento(
                datos.getFechaNacimiento()
        );

        estudiante.setSexo(
                datos.getSexo()
        );

        estudiante.setTelefono(
                datos.getTelefono()
        );

        estudiante.setFechaIngreso(
                datos.getFechaIngreso()
        );

        estudiante.setMontoMensual(
                datos.getMontoMensual()
        );

        estudiante.setDiaPago(
                datos.getDiaPago()
        );

        estudiante.setObservaciones(
                datos.getObservaciones()
        );

        estudiante.setEstado(
                datos.getEstado()
        );


        // -------------------------------------------------
        // ACTUALIZAR CATEGORÍA
        // -------------------------------------------------

        if (
                datos.getCategoria() != null &&
                datos.getCategoria().getId() != null
        ) {

            Categoria categoria =
                    categoriaRepository
                            .findById(
                                    datos
                                            .getCategoria()
                                            .getId()
                            )
                            .orElse(null);


            if (categoria == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "La categoría no existe."
                        );
            }


            estudiante.setCategoria(
                    categoria
            );

        } else {

            // Permite seleccionar "Sin categoría"
            estudiante.setCategoria(
                    null
            );
        }


        // -------------------------------------------------
        // ACTUALIZAR APODERADO
        // -------------------------------------------------

        if (
                datos.getApoderado() != null &&
                datos.getApoderado().getId() != null
        ) {

            Apoderado apoderado =
                    apoderadoRepository
                            .findById(
                                    datos
                                            .getApoderado()
                                            .getId()
                            )
                            .orElse(null);


            if (apoderado == null) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "El apoderado no existe."
                        );
            }


            estudiante.setApoderado(
                    apoderado
            );

        } else {

            // Permite seleccionar "Sin apoderado"
            estudiante.setApoderado(
                    null
            );
        }


        Estudiante actualizado =
                estudianteRepository
                        .save(estudiante);


        return ResponseEntity.ok(
                actualizado
        );
    }


    // =====================================================
    // ELIMINAR
    // Por ahora no lo utilizaremos desde Angular.
    // Preferimos activar/desactivar.
    // =====================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id
    ) {

        if (
                !estudianteRepository.existsById(id)
        ) {

            return ResponseEntity
                    .notFound()
                    .build();
        }


        estudianteRepository
                .deleteById(id);


        return ResponseEntity
                .noContent()
                .build();
    }

}