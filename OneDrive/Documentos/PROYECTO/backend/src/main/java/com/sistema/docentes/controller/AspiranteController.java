package com.sistema.docentes.controller;

import com.sistema.docentes.dto.AspiranteResponseDTO;
import com.sistema.docentes.dto.StatsDTO;
import com.sistema.docentes.dto.UpdateAspiranteRequest;
import com.sistema.docentes.model.User;
import com.sistema.docentes.repository.UserRepository;
import com.sistema.docentes.service.AspiranteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/aspirantes")
public class AspiranteController {

    @Autowired private AspiranteService aspiranteService;
    @Autowired private UserRepository userRepository;

    // ── Admin endpoints ─────────────────────────────────────────

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<List<AspiranteResponseDTO>> getAll() {
        return ResponseEntity.ok(aspiranteService.getAll());
    }

    @GetMapping("/convocatoria/{convId}")
    public ResponseEntity<List<AspiranteResponseDTO>> getByConvocatoria(@PathVariable Long convId) {
        return ResponseEntity.ok(aspiranteService.getByConvocatoria(convId));
    }

    @GetMapping("/ranking/{convId}")
    public ResponseEntity<List<AspiranteResponseDTO>> getRanking(@PathVariable Long convId) {
        return ResponseEntity.ok(aspiranteService.getRanking(convId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/stats")
    public ResponseEntity<StatsDTO> getStats() {
        return ResponseEntity.ok(aspiranteService.getStats());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/estado")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(aspiranteService.updateStatus(id, body.get("estado")));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/re-analizar")
    public ResponseEntity<?> reAnalyze(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(aspiranteService.reAnalyze(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/export/{convId}")
    public ResponseEntity<byte[]> exportCsv(@PathVariable Long convId) {
        byte[] csv = aspiranteService.exportRankingCsv(convId);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=ranking_" + convId + ".csv")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(csv);
    }

    // ── Aspirante endpoints ─────────────────────────────────────

    @GetMapping("/mis-postulaciones")
    public ResponseEntity<List<AspiranteResponseDTO>> getMyApplications(Authentication auth) {
        User user = getUserFromAuth(auth);
        return ResponseEntity.ok(aspiranteService.getMyApplications(user.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(aspiranteService.getById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/postular")
    public ResponseEntity<?> postular(
            @RequestParam Long convocatoriaId,
            Authentication auth) {
        try {
            User user = getUserFromAuth(auth);
            return ResponseEntity.ok(aspiranteService.postular(user.getId(), convocatoriaId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/upload-cv")
    public ResponseEntity<?> uploadCv(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        try {
            return ResponseEntity.ok(aspiranteService.uploadAndAnalyzeCv(id, file));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/datos")
    public ResponseEntity<?> updateData(
            @PathVariable Long id,
            @RequestBody UpdateAspiranteRequest request) {
        try {
            return ResponseEntity.ok(aspiranteService.updateData(id, request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/enviar")
    public ResponseEntity<?> submit(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(aspiranteService.submitApplication(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ── Helper ──────────────────────────────────────────────────

    private User getUserFromAuth(Authentication auth) {
        return userRepository.findByEmail(auth.getName())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
