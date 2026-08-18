package com.academia.backend.controller;

import com.academia.backend.entity.Apoderado;
import com.academia.backend.repository.ApoderadoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/apoderados")
public class ApoderadoController {

    private final ApoderadoRepository apoderadoRepository;

    public ApoderadoController(ApoderadoRepository apoderadoRepository) {
        this.apoderadoRepository = apoderadoRepository;
    }

    @GetMapping
    public List<Apoderado> listar() {
        return apoderadoRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Apoderado> buscar(@PathVariable Long id) {
        return apoderadoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Apoderado crear(@RequestBody Apoderado apoderado) {
        return apoderadoRepository.save(apoderado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Apoderado> actualizar(
            @PathVariable Long id,
            @RequestBody Apoderado datos) {

        return apoderadoRepository.findById(id)
                .map(apoderado -> {

                    apoderado.setNombres(datos.getNombres());
                    apoderado.setApellidos(datos.getApellidos());
                    apoderado.setDni(datos.getDni());
                    apoderado.setTelefono(datos.getTelefono());
                    apoderado.setCorreo(datos.getCorreo());

                    return ResponseEntity.ok(
                            apoderadoRepository.save(apoderado)
                    );
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {

        if (!apoderadoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        apoderadoRepository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
}