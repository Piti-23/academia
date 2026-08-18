package com.academia.backend.controller;

import com.academia.backend.dto.GenerarMensualidadesRequest;

import com.academia.backend.entity.Estudiante;
import com.academia.backend.entity.Mensualidad;

import com.academia.backend.repository.EstudianteRepository;
import com.academia.backend.repository.MensualidadRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

import java.util.HashMap;
import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/mensualidades")
public class MensualidadController {


    private final MensualidadRepository mensualidadRepository;

    private final EstudianteRepository estudianteRepository;


    public MensualidadController(
            MensualidadRepository mensualidadRepository,
            EstudianteRepository estudianteRepository
    ) {

        this.mensualidadRepository =
                mensualidadRepository;

        this.estudianteRepository =
                estudianteRepository;
    }


    // =========================================================
    // LISTAR TODAS LAS MENSUALIDADES
    // =========================================================

    @GetMapping
    public List<Mensualidad> listar() {

        actualizarVencidas();

        return mensualidadRepository
                .findAll();
    }


    // =========================================================
    // BALANCE MENSUAL
    //
    // Ejemplo:
    //
    // GET
    // /api/mensualidades/balance/SEPTIEMBRE-2026
    // =========================================================

    @GetMapping("/balance/{periodo}")
    public ResponseEntity<?> obtenerBalance(
            @PathVariable String periodo
    ) {

        actualizarVencidas();


        if (
                periodo == null ||
                periodo.isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El período es obligatorio."
                    );
        }


        String periodoNormalizado =
                periodo
                        .trim()
                        .toUpperCase();


        try {

            convertirPeriodo(
                    periodoNormalizado
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            e.getMessage()
                    );
        }


        List<Mensualidad> mensualidades =
                mensualidadRepository
                        .findByPeriodo(
                                periodoNormalizado
                        );


        BigDecimal esperado =
                BigDecimal.ZERO;

        BigDecimal cobrado =
                BigDecimal.ZERO;

        BigDecimal pendiente =
                BigDecimal.ZERO;

        BigDecimal vencido =
                BigDecimal.ZERO;


        int pagadas = 0;

        int pendientes = 0;

        int vencidas = 0;


        for (
                Mensualidad mensualidad :
                mensualidades
        ) {

            BigDecimal monto =
                    mensualidad.getMonto();


            if (monto == null) {

                continue;
            }


            esperado =
                    esperado.add(
                            monto
                    );


            String estado =
                    mensualidad.getEstado();


            if (
                    "PAGADO".equals(
                            estado
                    )
            ) {

                cobrado =
                        cobrado.add(
                                monto
                        );

                pagadas++;

            } else if (
                    "VENCIDO".equals(
                            estado
                    )
            ) {

                vencido =
                        vencido.add(
                                monto
                        );

                vencidas++;

            } else if (
                    "PENDIENTE".equals(
                            estado
                    )
            ) {

                pendiente =
                        pendiente.add(
                                monto
                        );

                pendientes++;
            }
        }


        BigDecimal porCobrar =
                pendiente.add(
                        vencido
                );


        Map<String, Object> respuesta =
                new HashMap<>();


        respuesta.put(
                "periodo",
                periodoNormalizado
        );


        respuesta.put(
                "cantidadMensualidades",
                mensualidades.size()
        );


        respuesta.put(
                "esperado",
                esperado
        );


        respuesta.put(
                "cobrado",
                cobrado
        );


        respuesta.put(
                "pendiente",
                pendiente
        );


        respuesta.put(
                "vencido",
                vencido
        );


        respuesta.put(
                "porCobrar",
                porCobrar
        );


        respuesta.put(
                "pagadas",
                pagadas
        );


        respuesta.put(
                "pendientes",
                pendientes
        );


        respuesta.put(
                "vencidas",
                vencidas
        );


        return ResponseEntity.ok(
                respuesta
        );
    }


    // =========================================================
    // RECORDATORIOS GENERALES DE COBRANZA
    //
    // GET
    // /api/mensualidades/recordatorios
    //
    // CLASIFICACIÓN:
    //
    // 1. VENCEN HOY
    // 2. PRÓXIMAS A VENCER
    // 3. VENCIDAS
    //
    // Por ahora consideramos "próxima a vencer"
    // toda mensualidad que vence dentro de 5 días.
    // =========================================================

    @GetMapping("/recordatorios")
    public ResponseEntity<?> obtenerRecordatorios() {

        // -----------------------------------------------------
        // ACTUALIZAR PRIMERO LOS ESTADOS VENCIDOS
        // -----------------------------------------------------

        actualizarVencidas();


        LocalDate hoy =
                LocalDate.now();


        int diasAnticipacion =
                5;


        LocalDate fechaLimite =
                hoy.plusDays(
                        diasAnticipacion
                );


        List<Mensualidad> mensualidades =
                mensualidadRepository
                        .findAll();


        // =====================================================
        // VENCEN HOY
        // =====================================================

        List<Mensualidad> vencenHoy =
                mensualidades
                        .stream()

                        .filter(
                                mensualidad ->
                                        "PENDIENTE".equals(
                                                mensualidad.getEstado()
                                        )
                        )

                        .filter(
                                mensualidad ->
                                        mensualidad
                                                .getFechaVencimiento()
                                                != null
                        )

                        .filter(
                                mensualidad ->
                                        mensualidad
                                                .getFechaVencimiento()
                                                .isEqual(hoy)
                        )

                        .toList();


        // =====================================================
        // PRÓXIMAS A VENCER
        //
        // Tiene que ser:
        //
        // fecha > hoy
        // fecha <= hoy + 5 días
        // estado = PENDIENTE
        // =====================================================

        List<Mensualidad> proximas =
                mensualidades
                        .stream()

                        .filter(
                                mensualidad ->
                                        "PENDIENTE".equals(
                                                mensualidad.getEstado()
                                        )
                        )

                        .filter(
                                mensualidad ->
                                        mensualidad
                                                .getFechaVencimiento()
                                                != null
                        )

                        .filter(
                                mensualidad ->
                                        mensualidad
                                                .getFechaVencimiento()
                                                .isAfter(hoy)
                        )

                        .filter(
                                mensualidad ->
                                        !mensualidad
                                                .getFechaVencimiento()
                                                .isAfter(
                                                        fechaLimite
                                                )
                        )

                        .toList();


        // =====================================================
        // VENCIDAS
        // =====================================================

        List<Mensualidad> vencidas =
                mensualidades
                        .stream()

                        .filter(
                                mensualidad ->
                                        "VENCIDO".equals(
                                                mensualidad.getEstado()
                                        )
                        )

                        .toList();


        // =====================================================
        // TOTALES ECONÓMICOS
        // =====================================================

        BigDecimal totalVencenHoy =
                BigDecimal.ZERO;


        BigDecimal totalProximas =
                BigDecimal.ZERO;


        BigDecimal totalVencidas =
                BigDecimal.ZERO;


        // -----------------------------------------------------
        // TOTAL VENCEN HOY
        // -----------------------------------------------------

        for (
                Mensualidad mensualidad :
                vencenHoy
        ) {

            if (
                    mensualidad.getMonto() != null
            ) {

                totalVencenHoy =
                        totalVencenHoy.add(
                                mensualidad.getMonto()
                        );
            }
        }


        // -----------------------------------------------------
        // TOTAL PRÓXIMAS
        // -----------------------------------------------------

        for (
                Mensualidad mensualidad :
                proximas
        ) {

            if (
                    mensualidad.getMonto() != null
            ) {

                totalProximas =
                        totalProximas.add(
                                mensualidad.getMonto()
                        );
            }
        }


        // -----------------------------------------------------
        // TOTAL VENCIDAS
        // -----------------------------------------------------

        for (
                Mensualidad mensualidad :
                vencidas
        ) {

            if (
                    mensualidad.getMonto() != null
            ) {

                totalVencidas =
                        totalVencidas.add(
                                mensualidad.getMonto()
                        );
            }
        }


        // =====================================================
        // RESPUESTA
        // =====================================================

        Map<String, Object> respuesta =
                new HashMap<>();


        respuesta.put(
                "fecha",
                hoy
        );


        respuesta.put(
                "diasAnticipacion",
                diasAnticipacion
        );


        // -----------------------------------------------------
        // CANTIDADES
        // -----------------------------------------------------

        respuesta.put(
                "cantidadVencenHoy",
                vencenHoy.size()
        );


        respuesta.put(
                "cantidadProximas",
                proximas.size()
        );


        respuesta.put(
                "cantidadVencidas",
                vencidas.size()
        );


        // -----------------------------------------------------
        // TOTALES
        // -----------------------------------------------------

        respuesta.put(
                "totalVencenHoy",
                totalVencenHoy
        );


        respuesta.put(
                "totalProximas",
                totalProximas
        );


        respuesta.put(
                "totalVencidas",
                totalVencidas
        );


        // -----------------------------------------------------
        // DETALLES
        // -----------------------------------------------------

        respuesta.put(
                "vencenHoy",
                vencenHoy
        );


        respuesta.put(
                "proximas",
                proximas
        );


        respuesta.put(
                "vencidas",
                vencidas
        );


        return ResponseEntity.ok(
                respuesta
        );
    }


    // =========================================================
    // LISTAR MENSUALIDADES DE UN ESTUDIANTE
    // =========================================================

    @GetMapping("/estudiante/{estudianteId}")
    public List<Mensualidad> listarPorEstudiante(
            @PathVariable Long estudianteId
    ) {

        actualizarVencidas();


        return mensualidadRepository
                .findByEstudianteId(
                        estudianteId
                );
    }


    // =========================================================
    // LISTAR MENSUALIDADES POR PERÍODO
    //
    // GET
    // /api/mensualidades/periodo/SEPTIEMBRE-2026
    // =========================================================

    @GetMapping("/periodo/{periodo}")
    public List<Mensualidad> listarPorPeriodo(
            @PathVariable String periodo
    ) {

        actualizarVencidas();


        String periodoNormalizado =
                periodo
                        .trim()
                        .toUpperCase();


        return mensualidadRepository
                .findByPeriodo(
                        periodoNormalizado
                );
    }


    // =========================================================
    // BUSCAR MENSUALIDAD POR ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<Mensualidad> buscarPorId(
            @PathVariable Long id
    ) {

        return mensualidadRepository
                .findById(id)
                .map(
                        ResponseEntity::ok
                )
                .orElse(
                        ResponseEntity
                                .notFound()
                                .build()
                );
    }


    // =========================================================
    // CREAR UNA MENSUALIDAD INDIVIDUAL
    // =========================================================

    @PostMapping
    public ResponseEntity<?> crear(
            @RequestBody Mensualidad mensualidad
    ) {

        // -----------------------------------------------------
        // VALIDAR ESTUDIANTE
        // -----------------------------------------------------

        if (
                mensualidad.getEstudiante() == null ||
                mensualidad.getEstudiante().getId() == null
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
                                mensualidad
                                        .getEstudiante()
                                        .getId()
                        )
                        .orElse(null);


        if (estudiante == null) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El estudiante no existe."
                    );
        }


        // -----------------------------------------------------
        // VALIDAR PERÍODO
        // -----------------------------------------------------

        if (
                mensualidad.getPeriodo() == null ||
                mensualidad.getPeriodo().isBlank()
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El período es obligatorio."
                    );
        }


        String periodo =
                mensualidad
                        .getPeriodo()
                        .trim()
                        .toUpperCase();


        try {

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


        mensualidad.setPeriodo(
                periodo
        );


        // -----------------------------------------------------
        // VALIDAR MONTO
        // -----------------------------------------------------

        if (
                mensualidad.getMonto() == null ||
                mensualidad.getMonto().signum() <= 0
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El monto debe ser mayor que cero."
                    );
        }


        // -----------------------------------------------------
        // VALIDAR FECHA DE VENCIMIENTO
        // -----------------------------------------------------

        if (
                mensualidad.getFechaVencimiento() == null
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha de vencimiento es obligatoria."
                    );
        }


        // -----------------------------------------------------
        // EVITAR DUPLICADOS
        //
        // estudiante + período
        // -----------------------------------------------------

        boolean existe =
                mensualidadRepository
                        .findByEstudianteIdAndPeriodo(
                                estudiante.getId(),
                                periodo
                        )
                        .isPresent();


        if (existe) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "El estudiante ya tiene una mensualidad para ese período."
                    );
        }


        mensualidad.setEstudiante(
                estudiante
        );


        mensualidad.setEstado(
                calcularEstado(
                        mensualidad
                )
        );


        Mensualidad guardada =
                mensualidadRepository
                        .save(
                                mensualidad
                        );


        return ResponseEntity.ok(
                guardada
        );
    }


    // =========================================================
    // GENERAR MENSUALIDADES PARA TODOS LOS ALUMNOS ACTIVOS
    //
    // POST
    // /api/mensualidades/generar
    //
    // BODY:
    //
    // {
    //   "periodo": "SEPTIEMBRE-2026"
    // }
    //
    // Cada alumno utiliza:
    //
    // - montoMensual
    // - diaPago
    //
    // =========================================================

        @PostMapping("/generar")
        public ResponseEntity<?> generarMensualidades(
                @RequestBody GenerarMensualidadesRequest request
        ) {

        // -----------------------------------------------------
        // VALIDAR PERÍODO
        // -----------------------------------------------------

        if (
                request.getPeriodo() == null ||
                request.getPeriodo().isBlank()
        ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "El período es obligatorio."
                        );
        }


        String periodo =
                request
                        .getPeriodo()
                        .trim()
                        .toUpperCase();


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


        // -----------------------------------------------------
        // BUSCAR ESTUDIANTES ACTIVOS
        // -----------------------------------------------------

        List<Estudiante> estudiantesActivos =
                estudianteRepository
                        .findByEstadoTrue();


        // -----------------------------------------------------
        // CONTADORES
        // -----------------------------------------------------

        int generadas = 0;

        int yaExistentes = 0;

        int sinMonto = 0;

        int sinDiaPago = 0;

        int antesDelIngreso = 0;

        int sinFechaIngreso = 0;


        BigDecimal totalGenerado =
                BigDecimal.ZERO;


        // -----------------------------------------------------
        // RECORRER ESTUDIANTES ACTIVOS
        // -----------------------------------------------------

        for (
                Estudiante estudiante :
                estudiantesActivos
        ) {


                // -------------------------------------------------
                // VALIDAR FECHA DE INGRESO
                // -------------------------------------------------

                if (
                        estudiante.getFechaIngreso() == null
                ) {

                sinFechaIngreso++;

                continue;
                }


                YearMonth mesIngreso =
                        YearMonth.from(
                                estudiante.getFechaIngreso()
                        );


                // -------------------------------------------------
                // NO GENERAR MESES ANTERIORES AL INGRESO
                // -------------------------------------------------

                if (
                        yearMonth.isBefore(
                                mesIngreso
                        )
                ) {

                antesDelIngreso++;

                continue;
                }


                // -------------------------------------------------
                // VERIFICAR DUPLICADO
                // -------------------------------------------------

                boolean existe =
                        mensualidadRepository
                                .findByEstudianteIdAndPeriodo(
                                        estudiante.getId(),
                                        periodo
                                )
                                .isPresent();


                if (existe) {

                yaExistentes++;

                continue;
                }


                // -------------------------------------------------
                // VALIDAR MONTO
                // -------------------------------------------------

                if (
                        estudiante.getMontoMensual() == null ||
                        estudiante
                                .getMontoMensual()
                                .signum() <= 0
                ) {

                sinMonto++;

                continue;
                }


                // -------------------------------------------------
                // VALIDAR DÍA DE PAGO
                // -------------------------------------------------

                if (
                        estudiante.getDiaPago() == null ||
                        estudiante.getDiaPago() < 1 ||
                        estudiante.getDiaPago() > 31
                ) {

                sinDiaPago++;

                continue;
                }


                // -------------------------------------------------
                // CALCULAR FECHA DE VENCIMIENTO
                // -------------------------------------------------

                int ultimoDiaDelMes =
                        yearMonth.lengthOfMonth();


                int diaVencimiento =
                        Math.min(
                                estudiante.getDiaPago(),
                                ultimoDiaDelMes
                        );


                LocalDate fechaVencimiento =
                        yearMonth.atDay(
                                diaVencimiento
                        );


                // -------------------------------------------------
                // SI ES EL MES DE INGRESO Y EL VENCIMIENTO QUEDA
                // ANTES DE LA FECHA DE INGRESO, USAR FECHA INGRESO
                // -------------------------------------------------

                if (
                        yearMonth.equals(
                                mesIngreso
                        ) &&
                        fechaVencimiento.isBefore(
                                estudiante.getFechaIngreso()
                        )
                ) {

                fechaVencimiento =
                        estudiante.getFechaIngreso();
                }


                // -------------------------------------------------
                // CREAR MENSUALIDAD
                // -------------------------------------------------

                Mensualidad mensualidad =
                        new Mensualidad();


                mensualidad.setEstudiante(
                        estudiante
                );


                mensualidad.setPeriodo(
                        periodo
                );


                mensualidad.setMonto(
                        estudiante.getMontoMensual()
                );


                mensualidad.setFechaVencimiento(
                        fechaVencimiento
                );


                mensualidad.setFechaPago(
                        null
                );


                mensualidad.setMetodoPago(
                        null
                );


                mensualidad.setObservaciones(
                        null
                );


                mensualidad.setEstado(
                        calcularEstado(
                                mensualidad
                        )
                );


                mensualidadRepository
                        .save(
                                mensualidad
                        );


                totalGenerado =
                        totalGenerado.add(
                                estudiante.getMontoMensual()
                        );


                generadas++;
        }


        // -----------------------------------------------------
        // RESPUESTA
        // -----------------------------------------------------

        Map<String, Object> respuesta =
                new HashMap<>();


        respuesta.put(
                "periodo",
                periodo
        );


        respuesta.put(
                "estudiantesActivos",
                estudiantesActivos.size()
        );


        respuesta.put(
                "generadas",
                generadas
        );


        respuesta.put(
                "yaExistentes",
                yaExistentes
        );


        respuesta.put(
                "sinMonto",
                sinMonto
        );


        respuesta.put(
                "sinDiaPago",
                sinDiaPago
        );


        respuesta.put(
                "antesDelIngreso",
                antesDelIngreso
        );


        respuesta.put(
                "sinFechaIngreso",
                sinFechaIngreso
        );


        respuesta.put(
                "totalGenerado",
                totalGenerado
        );


        return ResponseEntity.ok(
                respuesta
        );
        }


    // =========================================================
    // ACTUALIZAR MENSUALIDAD
    //
    // También sirve para registrar el pago.
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @RequestBody Mensualidad datos
    ) {

        Mensualidad mensualidad =
                mensualidadRepository
                        .findById(id)
                        .orElse(null);


        if (mensualidad == null) {

            return ResponseEntity
                    .notFound()
                    .build();
        }


        // -----------------------------------------------------
        // ACTUALIZAR MONTO
        // -----------------------------------------------------

        if (
                datos.getMonto() != null
        ) {

            if (
                    datos.getMonto().signum() <= 0
            ) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                "El monto debe ser mayor que cero."
                        );
            }


            mensualidad.setMonto(
                    datos.getMonto()
            );
        }


        // -----------------------------------------------------
        // ACTUALIZAR PERÍODO
        // -----------------------------------------------------

        if (
                datos.getPeriodo() != null &&
                !datos.getPeriodo().isBlank()
        ) {

            String nuevoPeriodo =
                    datos
                            .getPeriodo()
                            .trim()
                            .toUpperCase();


            try {

                convertirPeriodo(
                        nuevoPeriodo
                );

            } catch (IllegalArgumentException e) {

                return ResponseEntity
                        .badRequest()
                        .body(
                                e.getMessage()
                        );
            }


            if (
                    !nuevoPeriodo.equals(
                            mensualidad.getPeriodo()
                    )
            ) {

                boolean existe =
                        mensualidadRepository
                                .findByEstudianteIdAndPeriodo(
                                        mensualidad
                                                .getEstudiante()
                                                .getId(),
                                        nuevoPeriodo
                                )
                                .isPresent();


                if (existe) {

                    return ResponseEntity
                            .badRequest()
                            .body(
                                    "El estudiante ya tiene una mensualidad para ese período."
                            );
                }
            }


            mensualidad.setPeriodo(
                    nuevoPeriodo
            );
        }


        // -----------------------------------------------------
        // ACTUALIZAR VENCIMIENTO
        // -----------------------------------------------------

        if (
                datos.getFechaVencimiento() != null
        ) {

            mensualidad.setFechaVencimiento(
                    datos.getFechaVencimiento()
            );
        }


        // -----------------------------------------------------
        // REGISTRAR / MODIFICAR PAGO
        // -----------------------------------------------------

        if (
                datos.getFechaPago() != null &&
                datos
                        .getFechaPago()
                        .isAfter(
                                LocalDate.now()
                        )
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(
                            "La fecha de pago no puede ser futura."
                    );
        }


        mensualidad.setFechaPago(
                datos.getFechaPago()
        );


        mensualidad.setMetodoPago(
                datos.getMetodoPago()
        );


        mensualidad.setObservaciones(
                datos.getObservaciones()
        );


        // -----------------------------------------------------
        // RECALCULAR ESTADO
        // -----------------------------------------------------

        mensualidad.setEstado(
                calcularEstado(
                        mensualidad
                )
        );


        Mensualidad actualizada =
                mensualidadRepository
                        .save(
                                mensualidad
                        );


        return ResponseEntity.ok(
                actualizada
        );
    }


    // =========================================================
    // CONVERTIR PERÍODO
    //
    // SEPTIEMBRE-2026
    //
    //       ↓
    //
    // YearMonth.of(2026, 9)
    // =========================================================

    private YearMonth convertirPeriodo(
            String periodo
    ) {

        String[] partes =
                periodo
                        .split("-");


        if (
                partes.length != 2
        ) {

            throw new IllegalArgumentException(
                    "El período debe tener el formato MES-AÑO. Ejemplo: SEPTIEMBRE-2026."
            );
        }


        String nombreMes =
                partes[0]
                        .trim()
                        .toUpperCase();


        int anio;


        try {

            anio =
                    Integer.parseInt(
                            partes[1]
                                    .trim()
                    );

        } catch (NumberFormatException e) {

            throw new IllegalArgumentException(
                    "El año del período no es válido."
            );
        }


        if (
                anio < 2000 ||
                anio > 2100
        ) {

            throw new IllegalArgumentException(
                    "El año del período no es válido."
            );
        }


        int numeroMes;


        switch (nombreMes) {

            case "ENERO":
                numeroMes = 1;
                break;

            case "FEBRERO":
                numeroMes = 2;
                break;

            case "MARZO":
                numeroMes = 3;
                break;

            case "ABRIL":
                numeroMes = 4;
                break;

            case "MAYO":
                numeroMes = 5;
                break;

            case "JUNIO":
                numeroMes = 6;
                break;

            case "JULIO":
                numeroMes = 7;
                break;

            case "AGOSTO":
                numeroMes = 8;
                break;

            case "SEPTIEMBRE":
            case "SETIEMBRE":
                numeroMes = 9;
                break;

            case "OCTUBRE":
                numeroMes = 10;
                break;

            case "NOVIEMBRE":
                numeroMes = 11;
                break;

            case "DICIEMBRE":
                numeroMes = 12;
                break;

            default:

                throw new IllegalArgumentException(
                        "El mes indicado en el período no es válido."
                );
        }


        return YearMonth.of(
                anio,
                numeroMes
        );
    }


    // =========================================================
    // CALCULAR ESTADO AUTOMÁTICAMENTE
    // =========================================================

    private String calcularEstado(
            Mensualidad mensualidad
    ) {

        // -----------------------------------------------------
        // SI YA PAGÓ
        // -----------------------------------------------------

        if (
                mensualidad.getFechaPago() != null
        ) {

            return "PAGADO";
        }


        // -----------------------------------------------------
        // SI NO PAGÓ Y YA PASÓ EL VENCIMIENTO
        // -----------------------------------------------------

        if (
                mensualidad.getFechaVencimiento() != null &&
                mensualidad
                        .getFechaVencimiento()
                        .isBefore(
                                LocalDate.now()
                        )
        ) {

            return "VENCIDO";
        }


        // -----------------------------------------------------
        // TODAVÍA NO VENCE
        // -----------------------------------------------------

        return "PENDIENTE";
    }


    // =========================================================
    // ACTUALIZAR AUTOMÁTICAMENTE LOS VENCIDOS
    // =========================================================

    private void actualizarVencidas() {

        List<Mensualidad> mensualidades =
                mensualidadRepository
                        .findAll();


        for (
                Mensualidad mensualidad :
                mensualidades
        ) {

            String nuevoEstado =
                    calcularEstado(
                            mensualidad
                    );


            if (
                    mensualidad.getEstado() == null ||
                    !nuevoEstado.equals(
                            mensualidad.getEstado()
                    )
            ) {

                mensualidad.setEstado(
                        nuevoEstado
                );


                mensualidadRepository
                        .save(
                                mensualidad
                        );
            }
        }
    }

}