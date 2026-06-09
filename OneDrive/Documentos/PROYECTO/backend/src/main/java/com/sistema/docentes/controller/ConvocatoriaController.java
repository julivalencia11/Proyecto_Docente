package com.sistema.docentes.controller;

import com.sistema.docentes.model.Convocatoria;
import com.sistema.docentes.service.ConvocatoriaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/convocatorias")
public class ConvocatoriaController {

    @Autowired
    private ConvocatoriaService convocatoriaService;

    @GetMapping
    public ResponseEntity<List<Convocatoria>> getAll() {
        return ResponseEntity.ok(convocatoriaService.getAll());
    }

    @GetMapping("/activas")
    public ResponseEntity<List<Convocatoria>> getActivas() {
        return ResponseEntity.ok(convocatoriaService.getActivas());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(convocatoriaService.getById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<?> create(@RequestBody Convocatoria convocatoria) {
        try {
            return ResponseEntity.ok(convocatoriaService.create(convocatoria));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Convocatoria convocatoria) {
        try {
            return ResponseEntity.ok(convocatoriaService.update(id, convocatoria));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        convocatoriaService.delete(id);
        return ResponseEntity.ok().build();
    }
}
