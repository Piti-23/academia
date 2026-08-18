package com.academia.backend.controller;

import com.academia.backend.entity.Gasto;
import com.academia.backend.repository.GastoRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

import java.util.HashMap;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/gastos")
public class GastoController {

    private final GastoRepository gastoRepository;


    public GastoController(
            GastoRepository gastoRepository
    ) {

        this.gastoRepository =
                gastoRepository;
    }


    // =========================================================
    // LISTAR TODOS LOS GASTOS
    // =========================================================

    @GetMapping
    public List<Gasto> listar() {

        return gastoRepository.findAll();
    }


    // =========================================================
    // BUSCAR GASTO POR ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<Gasto> buscarPorId(
            @PathVariable Long id
    ) {

        return gastoRepository
                .findById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }


    // =========================================================
    // CREAR GASTO
    // =========================================================

    @PostMapping
    public ResponseEntity<?> crear(
            @RequestBody Gasto gasto
    ) {

        if (gasto.getFecha() == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha es obligatoria."
                    );
        }


        if (
                gasto.getFecha()
                        .isAfter(LocalDate.now())
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha del gasto no puede ser futura."
                    );
        }


        if (
                gasto.getConcepto() == null ||
                gasto.getConcepto().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El concepto es obligatorio."
                    );
        }


        if (
                gasto.getCategoria() == null ||
                gasto.getCategoria().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La categoría es obligatoria."
                    );
        }


        if (
                gasto.getMonto() == null ||
                gasto.getMonto().signum() <= 0
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El monto debe ser mayor que cero."
                    );
        }


        gasto.setConcepto(
                gasto.getConcepto()
                        .trim()
        );


        gasto.setCategoria(
                gasto.getCategoria()
                        .trim()
                        .toUpperCase()
        );


        if (
                gasto.getMetodoPago() != null &&
                !gasto.getMetodoPago().isBlank()
        ) {

            gasto.setMetodoPago(
                    gasto.getMetodoPago()
                            .trim()
                            .toUpperCase()
            );

        } else {

            gasto.setMetodoPago(null);
        }


        Gasto guardado =
                gastoRepository.save(
                        gasto
                );


        return ResponseEntity.ok(
                guardado
        );
    }


    // =========================================================
    // ACTUALIZAR GASTO
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Gasto datos
    ) {

        Gasto gasto =
                gastoRepository
                        .findById(id)
                        .orElse(null);


        if (gasto == null) {

            return ResponseEntity
                    .notFound()
                    .build();
        }


        if (datos.getFecha() == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha es obligatoria."
                    );
        }


        if (
                datos.getFecha()
                        .isAfter(LocalDate.now())
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha del gasto no puede ser futura."
                    );
        }


        if (
                datos.getConcepto() == null ||
                datos.getConcepto().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El concepto es obligatorio."
                    );
        }


        if (
                datos.getCategoria() == null ||
                datos.getCategoria().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La categoría es obligatoria."
                    );
        }


        if (
                datos.getMonto() == null ||
                datos.getMonto().signum() <= 0
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El monto debe ser mayor que cero."
                    );
        }


        gasto.setFecha(
                datos.getFecha()
        );


        gasto.setConcepto(
                datos.getConcepto()
                        .trim()
        );


        gasto.setCategoria(
                datos.getCategoria()
                        .trim()
                        .toUpperCase()
        );


        gasto.setMonto(
                datos.getMonto()
        );


        if (
                datos.getMetodoPago() != null &&
                !datos.getMetodoPago().isBlank()
        ) {

            gasto.setMetodoPago(
                    datos.getMetodoPago()
                            .trim()
                            .toUpperCase()
            );

        } else {

            gasto.setMetodoPago(null);
        }


        gasto.setObservaciones(
                datos.getObservaciones()
        );


        Gasto actualizado =
                gastoRepository.save(
                        gasto
                );


        return ResponseEntity.ok(
                actualizado
        );
    }


    // =========================================================
    // ELIMINAR GASTO
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable Long id
    ) {

        if (
                !gastoRepository.existsById(id)
        ) {

            return ResponseEntity
                    .notFound()
                    .build();
        }


        gastoRepository.deleteById(id);


        return ResponseEntity
                .noContent()
                .build();
    }


    // =========================================================
    // LISTAR GASTOS POR MES
    //
    // Ejemplo:
    // GET /api/gastos/periodo/AGOSTO-2026
    // =========================================================

    @GetMapping("/periodo/{periodo}")
    public ResponseEntity<?> listarPorPeriodo(
            @PathVariable String periodo
    ) {

        YearMonth yearMonth;


        try {

            yearMonth =
                    convertirPeriodo(
                            periodo
                    );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );
        }


        LocalDate inicio =
                yearMonth.atDay(1);


        LocalDate fin =
                yearMonth.atEndOfMonth();


        List<Gasto> gastos =
                gastoRepository
                        .findByFechaBetween(
                                inicio,
                                fin
                        );


        return ResponseEntity.ok(
                gastos
        );
    }


    // =========================================================
    // RESUMEN DE GASTOS POR MES
    //
    // GET /api/gastos/resumen/AGOSTO-2026
    // =========================================================

    @GetMapping("/resumen/{periodo}")
    public ResponseEntity<?> obtenerResumen(
            @PathVariable String periodo
    ) {

        YearMonth yearMonth;


        try {

            yearMonth =
                    convertirPeriodo(
                            periodo
                    );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );
        }


        LocalDate inicio =
                yearMonth.atDay(1);


        LocalDate fin =
                yearMonth.atEndOfMonth();


        List<Gasto> gastos =
                gastoRepository
                        .findByFechaBetween(
                                inicio,
                                fin
                        );


        // =====================================================
        // TOTAL GENERAL
        // =====================================================

        BigDecimal totalGastos =
                BigDecimal.ZERO;


        // =====================================================
        // TOTAL DE DINERO POR CATEGORÍA
        // =====================================================

        Map<String, BigDecimal> totalPorCategoria =
                new HashMap<>();


        // =====================================================
        // CANTIDAD DE GASTOS POR CATEGORÍA
        // =====================================================

        Map<String, Integer> cantidadPorCategoria =
                new HashMap<>();


        // =====================================================
        // RECORRER LOS GASTOS
        // =====================================================

        for (
                Gasto gasto :
                gastos
        ) {

            if (
                    gasto.getMonto() == null
            ) {

                continue;
            }


            // -------------------------------------------------
            // SUMAR AL TOTAL GENERAL
            // -------------------------------------------------

            totalGastos =
                    totalGastos.add(
                            gasto.getMonto()
                    );


            // -------------------------------------------------
            // OBTENER CATEGORÍA
            // -------------------------------------------------

            String categoria =
                    gasto.getCategoria();


            if (
                    categoria == null ||
                    categoria.isBlank()
            ) {

                categoria = "OTROS";
            }


            categoria =
                    categoria
                            .trim()
                            .toUpperCase();


            // -------------------------------------------------
            // SUMAR MONTO DE LA CATEGORÍA
            // -------------------------------------------------

            totalPorCategoria.merge(
                    categoria,
                    gasto.getMonto(),
                    BigDecimal::add
            );


            // -------------------------------------------------
            // CONTAR GASTO DE LA CATEGORÍA
            // -------------------------------------------------

            cantidadPorCategoria.merge(
                    categoria,
                    1,
                    Integer::sum
            );
        }


        // =====================================================
        // RESPUESTA
        // =====================================================

        Map<String, Object> respuesta =
                new HashMap<>();


        respuesta.put(
                "periodo",
                periodo
                        .trim()
                        .toUpperCase()
        );


        respuesta.put(
                "cantidadGastos",
                gastos.size()
        );


        respuesta.put(
                "totalGastos",
                totalGastos
        );


        respuesta.put(
                "totalPorCategoria",
                totalPorCategoria
        );


        respuesta.put(
                "cantidadPorCategoria",
                cantidadPorCategoria
        );


        return ResponseEntity.ok(
                respuesta
        );
    }

    // =========================================================
    // CONVERTIR PERÍODO
    // =========================================================

    private YearMonth convertirPeriodo(
            String periodo
    ) {

        if (
                periodo == null ||
                periodo.isBlank()
        ) {

            throw new IllegalArgumentException(
                    "El período es obligatorio."
            );
        }


        String[] partes =
                periodo
                        .trim()
                        .toUpperCase()
                        .split("-");


        if (partes.length != 2) {

            throw new IllegalArgumentException(
                    "El período debe tener el formato MES-AÑO."
            );
        }


        int anio;


        try {

            anio =
                    Integer.parseInt(
                            partes[1]
                    );

        } catch (NumberFormatException e) {

            throw new IllegalArgumentException(
                    "El año del período no es válido."
            );
        }


        int mes;


        switch (partes[0]) {

            case "ENERO":
                mes = 1;
                break;

            case "FEBRERO":
                mes = 2;
                break;

            case "MARZO":
                mes = 3;
                break;

            case "ABRIL":
                mes = 4;
                break;

            case "MAYO":
                mes = 5;
                break;

            case "JUNIO":
                mes = 6;
                break;

            case "JULIO":
                mes = 7;
                break;

            case "AGOSTO":
                mes = 8;
                break;

            case "SEPTIEMBRE":
            case "SETIEMBRE":
                mes = 9;
                break;

            case "OCTUBRE":
                mes = 10;
                break;

            case "NOVIEMBRE":
                mes = 11;
                break;

            case "DICIEMBRE":
                mes = 12;
                break;

            default:

                throw new IllegalArgumentException(
                        "El mes del período no es válido."
                );
        }


        return YearMonth.of(
                anio,
                mes
        );
    }

}