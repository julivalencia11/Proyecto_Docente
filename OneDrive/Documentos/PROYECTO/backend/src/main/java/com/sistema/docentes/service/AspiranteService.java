package com.sistema.docentes.service;

import com.sistema.docentes.dto.AiAnalysisResponse;
import com.sistema.docentes.dto.AspiranteResponseDTO;
import com.sistema.docentes.dto.StatsDTO;
import com.sistema.docentes.dto.UpdateAspiranteRequest;
import com.sistema.docentes.model.Aspirante;
import com.sistema.docentes.model.Convocatoria;
import com.sistema.docentes.model.EstadoAspirante;
import com.sistema.docentes.model.User;
import com.sistema.docentes.repository.AspiranteRepository;
import com.sistema.docentes.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AspiranteService {

    @Autowired private AspiranteRepository aspiranteRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ConvocatoriaService convocatoriaService;
    @Autowired private PdfService pdfService;
    @Autowired private GeminiService geminiService;
    @Autowired private ScoringService scoringService;

    @Value("${app.upload.dir:./uploads/cvs}")
    private String uploadDir;

    // ── Admin: get all ─────────────────────────────────────────

    public List<AspiranteResponseDTO> getAll() {
        return aspiranteRepository.findAll().stream()
            .map(AspiranteResponseDTO::from)
            .collect(Collectors.toList());
    }

    public List<AspiranteResponseDTO> getByConvocatoria(Long convId) {
        return aspiranteRepository.findByConvocatoriaId(convId).stream()
            .map(AspiranteResponseDTO::from)
            .collect(Collectors.toList());
    }

    public List<AspiranteResponseDTO> getRanking(Long convId) {
        return aspiranteRepository.findRankingByConvocatoria(convId).stream()
            .map(AspiranteResponseDTO::from)
            .collect(Collectors.toList());
    }

    // ── Aspirante: own applications ────────────────────────────

    public List<AspiranteResponseDTO> getMyApplications(Long userId) {
        return aspiranteRepository.findByUserId(userId).stream()
            .map(AspiranteResponseDTO::from)
            .collect(Collectors.toList());
    }

    public AspiranteResponseDTO getById(Long id) {
        return AspiranteResponseDTO.from(findById(id));
    }

    // ── Postulate ──────────────────────────────────────────────

    public AspiranteResponseDTO postular(Long userId, Long convocatoriaId) {
        if (aspiranteRepository.existsByUserIdAndConvocatoriaId(userId, convocatoriaId)) {
            throw new RuntimeException("Ya tienes una postulación activa para esta convocatoria.");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Convocatoria convocatoria = convocatoriaService.getById(convocatoriaId);

        if (convocatoria.isFinalizada()) {
            throw new RuntimeException("Esta convocatoria ya está cerrada y no acepta nuevas postulaciones.");
        }

        Aspirante aspirante = new Aspirante();
        aspirante.setUser(user);
        aspirante.setConvocatoria(convocatoria);
        aspirante.setEstado(EstadoAspirante.BORRADOR);

        return AspiranteResponseDTO.from(aspiranteRepository.save(aspirante));
    }

    // ── CV Upload + AI Analysis ────────────────────────────────

    public AspiranteResponseDTO uploadAndAnalyzeCv(Long aspiranteId, MultipartFile file) {
        Aspirante aspirante = findById(aspiranteId);

        if (aspirante.isFinalizada()) {
            throw new RuntimeException("La postulación ya fue enviada y no puede modificarse.");
        }

        String storedPath = saveFile(file, aspiranteId);
        aspirante.setCvFilePath(storedPath);
        aspirante.setCvOriginalName(file.getOriginalFilename());
        aspirante.setIaProcessed(false);
        aspirante.setIaError(null);
        aspiranteRepository.save(aspirante);

        return runAiAnalysis(aspirante, file);
    }

    public AspiranteResponseDTO reAnalyze(Long aspiranteId) {
        Aspirante aspirante = findById(aspiranteId);
        if (aspirante.getCvFilePath() == null) {
            throw new RuntimeException("No hay hoja de vida cargada en esta postulación.");
        }
        if (aspirante.isFinalizada()) {
            throw new RuntimeException("La postulación ya fue enviada y no puede modificarse.");
        }

        try {
            // ── FIX: releer el archivo guardado con PdfService correctamente ──
            Path cvPath = Paths.get(aspirante.getCvFilePath());
            byte[] fileBytes = Files.readAllBytes(cvPath);
            String fileName = aspirante.getCvOriginalName() != null
                    ? aspirante.getCvOriginalName() : "cv.pdf";

            String cvText = pdfService.extractTextFromBytes(fileBytes, fileName);
            aspirante.setIaProcessed(false);
            aspirante.setIaError(null);
            applyAiResponse(aspirante, geminiService.analyzeCV(
                cvText, aspirante.getConvocatoria().getDescripcion()));
            return AspiranteResponseDTO.from(aspiranteRepository.save(aspirante));
        } catch (Exception e) {
            aspirante.setIaError(e.getMessage());
            aspiranteRepository.save(aspirante);
            throw new RuntimeException("Re-analysis failed: " + e.getMessage(), e);
        }
    }

    // ── Manual data update ─────────────────────────────────────

    public AspiranteResponseDTO updateData(Long aspiranteId, UpdateAspiranteRequest req) {
        Aspirante aspirante = findById(aspiranteId);

        if (aspirante.isFinalizada()) {
            throw new RuntimeException("La postulación ya fue enviada y no puede modificarse.");
        }

        applyRequest(aspirante, req);
        scoringService.calculateAndApply(aspirante);
        return AspiranteResponseDTO.from(aspiranteRepository.save(aspirante));
    }

    // ── Submit application ─────────────────────────────────────

    public AspiranteResponseDTO submitApplication(Long aspiranteId) {
        Aspirante aspirante = findById(aspiranteId);

        if (aspirante.isFinalizada()) {
            throw new RuntimeException("Esta postulación ya fue enviada anteriormente.");
        }
        if (aspirante.getCvFilePath() == null) {
            throw new RuntimeException("Debes subir tu hoja de vida antes de enviar la postulación.");
        }

        aspirante.setEstado(EstadoAspirante.ENVIADO);
        aspirante.setFinalizada(true);
        return AspiranteResponseDTO.from(aspiranteRepository.save(aspirante));
    }

    // ── Admin: update status ───────────────────────────────────

    public AspiranteResponseDTO updateStatus(Long aspiranteId, String estadoStr) {
        Aspirante aspirante = findById(aspiranteId);
        try {
            EstadoAspirante estado = EstadoAspirante.valueOf(estadoStr.toUpperCase());
            aspirante.setEstado(estado);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid state: " + estadoStr);
        }
        return AspiranteResponseDTO.from(aspiranteRepository.save(aspirante));
    }

    // ── Dashboard stats ────────────────────────────────────────

    public StatsDTO getStats() {
        StatsDTO stats = new StatsDTO();
        stats.setTotalAspirantes(aspiranteRepository.count());
        stats.setAspirantesEnviados(aspiranteRepository.countByEstado(EstadoAspirante.ENVIADO)
            + aspiranteRepository.countByEstado(EstadoAspirante.EN_PROCESO));
        stats.setAspirantesAceptados(aspiranteRepository.countByEstado(EstadoAspirante.ACEPTADO));
        stats.setAspirantesRechazados(aspiranteRepository.countByEstado(EstadoAspirante.RECHAZADO));
        stats.setConvocatoriasActivas(convocatoriaService.countActivas());
        stats.setConvocatoriasTotal(convocatoriaService.countAll());
        Double avg = aspiranteRepository.findAveragePuntuacion();
        stats.setPromedioGeneral(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        return stats;
    }

    // ── CSV Export ─────────────────────────────────────────────

    public byte[] exportRankingCsv(Long convId) {
        List<AspiranteResponseDTO> ranking = getRanking(convId);
        StringBuilder csv = new StringBuilder();
        csv.append("Pos,Nombre,Email,Total,Experiencia,Formacion,Produccion,Ponencias,Investigacion,Premios,Estado\n");
        int pos = 1;
        for (AspiranteResponseDTO a : ranking) {
            csv.append(pos++).append(",")
               .append(csvEscape(a.getNombreCompleto())).append(",")
               .append(csvEscape(a.getEmail())).append(",")
               .append(a.getPuntuacionTotal()).append(",")
               .append(a.getScores().getOrDefault("experiencia", 0)).append(",")
               .append(a.getScores().getOrDefault("formacion", 0)).append(",")
               .append(a.getScores().getOrDefault("produccion", 0)).append(",")
               .append(a.getScores().getOrDefault("ponencias", 0)).append(",")
               .append(a.getScores().getOrDefault("investigacion", 0)).append(",")
               .append(a.getScores().getOrDefault("premios", 0)).append(",")
               .append(a.getEstado()).append("\n");
        }
        return csv.toString().getBytes();
    }

    // ── Private helpers ────────────────────────────────────────

    private Aspirante findById(Long id) {
        return aspiranteRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Aspirante not found: " + id));
    }

    private String saveFile(MultipartFile file, Long aspiranteId) {
        try {
            Path dir = Paths.get(uploadDir);
            Files.createDirectories(dir);
            String ext = getExtension(file.getOriginalFilename());
            String filename = "aspirante_" + aspiranteId + "_" + UUID.randomUUID() + ext;
            Path target = dir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return target.toString();
        } catch (IOException e) {
            throw new RuntimeException("Failed to save file: " + e.getMessage(), e);
        }
    }

    private String getExtension(String filename) {
        if (filename == null) return ".pdf";
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot) : ".pdf";
    }

    private AspiranteResponseDTO runAiAnalysis(Aspirante aspirante, MultipartFile file) {
        try {
            String cvText = pdfService.extractText(file);
            AiAnalysisResponse ai = geminiService.analyzeCV(
                cvText, aspirante.getConvocatoria().getDescripcion());
            applyAiResponse(aspirante, ai);
            aspirante.setIaError(null);
        } catch (Exception e) {
            aspirante.setIaError(e.getMessage());
            aspirante.setIaProcessed(false);
        }
        return AspiranteResponseDTO.from(aspiranteRepository.save(aspirante));
    }

    private void applyAiResponse(Aspirante aspirante, AiAnalysisResponse ai) {
        aspirante.setExperienciaAnios(safe(ai.getExperienciaAnios()));
        aspirante.setFormacionNivel(safe(ai.getFormacionNivel()));
        aspirante.setLibros(safe(ai.getLibros()));
        aspirante.setArticulosIndexados(safe(ai.getArticulosIndexados()));
        aspirante.setArticulosNoIndexados(safe(ai.getArticulosNoIndexados()));
        aspirante.setCapitulosLibro(safe(ai.getCapitulosLibro()));
        aspirante.setPonenciasInternacionales(safe(ai.getPonenciasInternacionales()));
        aspirante.setPonenciasNacionales(safe(ai.getPonenciasNacionales()));
        aspirante.setProyectosInvestigacion(safe(ai.getProyectosInvestigacion()));
        aspirante.setGruposInvestigacion(safe(ai.getGruposInvestigacion()));
        aspirante.setPatentes(safe(ai.getPatentes()));
        aspirante.setPremiosNacionales(safe(ai.getPremiosNacionales()));
        aspirante.setPremiosInternacionales(safe(ai.getPremiosInternacionales()));
        aspirante.setReconocimientos(safe(ai.getReconocimientos()));
        aspirante.setObservacionesIa(ai.getObservaciones());
        aspirante.setIaProcessed(true);
        scoringService.calculateAndApply(aspirante);
    }

    private void applyRequest(Aspirante aspirante, UpdateAspiranteRequest req) {
        if (req.getExperienciaAnios() != null)        aspirante.setExperienciaAnios(req.getExperienciaAnios());
        if (req.getFormacionNivel() != null)           aspirante.setFormacionNivel(req.getFormacionNivel());
        if (req.getLibros() != null)                   aspirante.setLibros(req.getLibros());
        if (req.getArticulosIndexados() != null)       aspirante.setArticulosIndexados(req.getArticulosIndexados());
        if (req.getArticulosNoIndexados() != null)     aspirante.setArticulosNoIndexados(req.getArticulosNoIndexados());
        if (req.getCapitulosLibro() != null)           aspirante.setCapitulosLibro(req.getCapitulosLibro());
        if (req.getPonenciasInternacionales() != null) aspirante.setPonenciasInternacionales(req.getPonenciasInternacionales());
        if (req.getPonenciasNacionales() != null)      aspirante.setPonenciasNacionales(req.getPonenciasNacionales());
        if (req.getProyectosInvestigacion() != null)   aspirante.setProyectosInvestigacion(req.getProyectosInvestigacion());
        if (req.getGruposInvestigacion() != null)      aspirante.setGruposInvestigacion(req.getGruposInvestigacion());
        if (req.getPatentes() != null)                 aspirante.setPatentes(req.getPatentes());
        if (req.getPremiosNacionales() != null)        aspirante.setPremiosNacionales(req.getPremiosNacionales());
        if (req.getPremiosInternacionales() != null)   aspirante.setPremiosInternacionales(req.getPremiosInternacionales());
        if (req.getReconocimientos() != null)          aspirante.setReconocimientos(req.getReconocimientos());
        if (req.getObservacionesIa() != null)          aspirante.setObservacionesIa(req.getObservacionesIa());
    }

    private int safe(Integer value) {
        return value != null ? Math.max(0, value) : 0;
    }

    private String csvEscape(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
