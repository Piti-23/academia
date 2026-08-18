package com.academia.backend.controller;

import com.academia.backend.entity.Categoria;
import com.academia.backend.repository.CategoriaRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaRepository categoriaRepository;

    public CategoriaController(
            CategoriaRepository categoriaRepository
    ) {
        this.categoriaRepository = categoriaRepository;
    }


    // LISTAR TODAS LAS CATEGORÍAS
    @GetMapping
    public List<Categoria> listar() {

        return categoriaRepository.findAll();

    }


    // BUSCAR CATEGORÍA POR ID
    @GetMapping("/{id}")
    public ResponseEntity<Categoria> buscarPorId(
            @PathVariable Long id
    ) {

        return categoriaRepository
                .findById(id)
                .map(ResponseEntity::ok)
                .orElse(
                    ResponseEntity.notFound().build()
                );

    }


    // CREAR CATEGORÍA
    @PostMapping
    public ResponseEntity<?> crear(
            @RequestBody Categoria categoria
    ) {

        // Validar nombre
        if (
            categoria.getNombre() == null ||
            categoria.getNombre().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                        "El nombre de la categoría es obligatorio."
                    );

        }


        // Validar edades
        if (
            categoria.getEdadMinima() == null ||
            categoria.getEdadMaxima() == null
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                        "Las edades mínima y máxima son obligatorias."
                    );

        }


        // Validar rango
        if (
            categoria.getEdadMinima() >
            categoria.getEdadMaxima()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                        "La edad mínima no puede ser mayor que la edad máxima."
                    );

        }


        // Validar nombre duplicado
        if (
            categoriaRepository
                .findByNombreIgnoreCase(
                    categoria.getNombre()
                )
                .isPresent()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                        "Ya existe una categoría con ese nombre."
                    );

        }


        // Estado por defecto
        if (categoria.getEstado() == null) {

            categoria.setEstado(true);

        }


        Categoria guardada =
                categoriaRepository.save(
                    categoria
                );


        return ResponseEntity.ok(
            guardada
        );

    }


    // ACTUALIZAR CATEGORÍA
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Categoria datos
    ) {

        return categoriaRepository
                .findById(id)
                .map(categoria -> {

                    categoria.setNombre(
                        datos.getNombre()
                    );

                    categoria.setEdadMinima(
                        datos.getEdadMinima()
                    );

                    categoria.setEdadMaxima(
                        datos.getEdadMaxima()
                    );

                    categoria.setEstado(
                        datos.getEstado()
                    );


                    Categoria actualizada =
                            categoriaRepository.save(
                                categoria
                            );


                    return ResponseEntity.ok(
                        actualizada
                    );

                })
                .orElse(
                    ResponseEntity.notFound().build()
                );

    }

}