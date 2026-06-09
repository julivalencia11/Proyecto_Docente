package com.sistema.docentes.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sistema.docentes.dto.AiAnalysisResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * Servicio de análisis de CV usando Groq API (Llama 3.3 70B).
 * Completamente gratuito — https://console.groq.com
 */
@Service
public class GeminiService {

    @Value("${groq.api.key}")
    private String apiKey;

    private static final String API_URL = "https://api.groq.com/openai/v1/chat/completions";

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AiAnalysisResponse analyzeCV(String cvText, String jobDescription) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            Map<String, Object> requestBody = Map.of(
                "model", "llama-3.3-70b-versatile",
                "temperature", 0.1,
                "max_tokens", 2048,
                "response_format", Map.of("type", "json_object"),
                "messages", List.of(
                    Map.of("role", "system", "content", buildSystemPrompt()),
                    Map.of("role", "user",   "content", buildUserPrompt(cvText, jobDescription))
                )
            );

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            String responseStr = restTemplate.postForObject(API_URL, entity, String.class);

            JsonNode root = objectMapper.readTree(responseStr);
            String text = root
                .path("choices").get(0)
                .path("message")
                .path("content").asText();

            String jsonText = extractJson(text);
            AiAnalysisResponse response = objectMapper.readValue(jsonText, AiAnalysisResponse.class);
            sanitize(response);
            return response;

        } catch (Exception e) {
            throw new RuntimeException("Error al analizar el CV con IA: " + e.getMessage(), e);
        }
    }

    private String buildSystemPrompt() {
        return """
Eres un experto evaluador académico universitario colombiano especializado en convocatorias docentes \
y baremos de calificación. Tu única tarea es leer un CV y extraer datos cuantitativos precisos \
para calcular el puntaje del aspirante según criterios académicos colombianos.

REGLAS ABSOLUTAS:
- Responde SIEMPRE con un objeto JSON válido y nada más.
- Si un dato no aparece explícitamente en el CV, su valor es 0.
- NUNCA inventes datos ni inferas lo que no está escrito.
- Cuenta SOLO lo que está claramente documentado en el CV.
- Para años de experiencia: calcula desde la fecha más antigua de docencia hasta hoy (2025).
- El nivel de formación siempre es el MÁS ALTO que tenga.
""";
    }

    private String buildUserPrompt(String cvText, String jobDescription) {
        String cvTruncated = cvText != null && cvText.length() > 14000
                ? cvText.substring(0, 14000) + "\n[... texto truncado por longitud ...]"
                : cvText;

        return """
═══════════════════════════════════════════════════
DESCRIPCIÓN DEL CARGO AL QUE APLICA EL ASPIRANTE
═══════════════════════════════════════════════════
""" + jobDescription + """

═══════════════════════════════════════════════════
CV DEL CANDIDATO (texto extraído del PDF)
═══════════════════════════════════════════════════
""" + cvTruncated + """

═══════════════════════════════════════════════════
INSTRUCCIONES DE EXTRACCIÓN — LEE CON CUIDADO
═══════════════════════════════════════════════════

1. experienciaAnios (entero 0-50):
   Suma todos los años como docente, profesor, catedrático o instructor en instituciones
   educativas. Calcula la diferencia entre la fecha de inicio más antigua de docencia y 2025.
   Si hay periodos solapados, no los dupliques. NO cuentes experiencia profesional no docente.

2. formacionNivel (entero 1-5) — toma el nivel MÁS ALTO:
   1 = Pregrado / Licenciatura / Título profesional (Ingeniero, Médico, Abogado, etc.)
   2 = Especialización / Especialidad médica / Diploma posgrado
   3 = Maestría / Magíster / MSc / MBA / MEd / MPhil
   4 = Doctorado / PhD / Doctor en Ciencias / Dr.
   5 = Posdoctorado / Postdoctoral fellow / Postdoc
   NOTA: Si el doctorado está "en curso" o "candidato", cuenta el nivel anterior terminado.

3. libros (entero):
   Libros completos publicados con ISBN donde el candidato sea autor o coautor principal.
   NO cuentes: tesis de grado, apuntes de clase, material didáctico sin ISBN.

4. articulosIndexados (entero):
   Artículos en revistas científicas indexadas en: Scopus, Web of Science (WoS), SciELO,
   Latindex Catálogo 2.0, PubMed, IEEE Xplore, Emerald, Springer, Elsevier.
   Señales en el CV: "Q1", "Q2", "Q3", "JCR", "SJR", "DOI", "indexed in", "ISSN".

5. articulosNoIndexados (entero):
   Artículos en revistas sin indexación reconocida, memorias de congreso publicadas como
   artículo, revistas institucionales, boletines académicos.

6. capitulosLibro (entero):
   Capítulos escritos en libros editados por terceros, con ISBN. NO prólogos ni presentaciones.

7. ponenciasInternacionales (entero):
   Presentaciones como ponente en congresos o simposios fuera de Colombia, o eventos
   internacionales celebrados en Colombia con participantes de múltiples países.
   Palabras clave: "International", "Mundial", "Congress", "IEEE", "ACM", país extranjero.

8. ponenciasNacionales (entero):
   Presentaciones como ponente en congresos o simposios dentro de Colombia de alcance
   nacional o regional. NO cuentes asistencias, solo ponencias presentadas.

9. proyectosInvestigacion (entero):
   Proyectos formales de investigación financiados o avalados institucionalmente
   (MinCiencias, Colciencias, universidades, empresas). NO cuentes tesis ni trabajos de grado.

10. gruposInvestigacion (entero):
    Grupos de investigación registrados en GrupLAC / MinCiencias / Colciencias donde el
    candidato sea miembro activo. Señales: "categoría A1", "A", "B", "C", "Reconocido",
    "Investigador Senior", "Asociado", "Junior" de Colciencias.

11. patentes (entero):
    Patentes de invención, modelos de utilidad, diseños industriales o software con registro
    formal de propiedad intelectual (SIC Colombia, USPTO, EPO, etc.).

12. premiosNacionales (entero):
    Premios, distinciones o menciones de honor otorgados por instituciones, universidades,
    asociaciones o entidades gubernamentales colombianas.

13. premiosInternacionales (entero):
    Premios o distinciones otorgados por instituciones o gobiernos de otros países.

14. reconocimientos (entero):
    Otras distinciones académicas: "mejor docente", "docente destacado", becas competitivas
    nacionales o internacionales (Fulbright, DAAD, Colciencias), membresías honorarias,
    fellowships, menciones que no sean premios formales.

15. observaciones (texto en español):
    Escribe exactamente 3-4 oraciones en español que incluyan:
    a) Perfil académico general del candidato (qué es, en qué área, cuánta experiencia)
    b) Sus 2-3 fortalezas más destacadas en relación con el cargo
    c) Una oportunidad de mejora o aspecto a verificar
    Sé específico con datos del CV. NO uses frases genéricas.

═══════════════════════════════════════════════════
RESPONDE ÚNICAMENTE CON ESTE JSON (sin explicaciones):
═══════════════════════════════════════════════════
{
  "experienciaAnios": 0,
  "formacionNivel": 0,
  "libros": 0,
  "articulosIndexados": 0,
  "articulosNoIndexados": 0,
  "capitulosLibro": 0,
  "ponenciasInternacionales": 0,
  "ponenciasNacionales": 0,
  "proyectosInvestigacion": 0,
  "gruposInvestigacion": 0,
  "patentes": 0,
  "premiosNacionales": 0,
  "premiosInternacionales": 0,
  "reconocimientos": 0,
  "observaciones": "texto aquí"
}
""";
    }

    private String extractJson(String text) {
        String cleaned = text
            .replaceAll("(?s)```json\\s*", "")
            .replaceAll("(?s)```\\s*", "")
            .trim();
        int start = cleaned.indexOf('{');
        int end   = cleaned.lastIndexOf('}');
        if (start >= 0 && end > start) {
            return cleaned.substring(start, end + 1);
        }
        return cleaned;
    }

    private void sanitize(AiAnalysisResponse r) {
        r.setExperienciaAnios(clamp(r.getExperienciaAnios(), 0, 50));
        r.setFormacionNivel(clamp(r.getFormacionNivel(), 0, 5));
        r.setLibros(clamp(r.getLibros(), 0, 100));
        r.setArticulosIndexados(clamp(r.getArticulosIndexados(), 0, 500));
        r.setArticulosNoIndexados(clamp(r.getArticulosNoIndexados(), 0, 500));
        r.setCapitulosLibro(clamp(r.getCapitulosLibro(), 0, 200));
        r.setPonenciasInternacionales(clamp(r.getPonenciasInternacionales(), 0, 200));
        r.setPonenciasNacionales(clamp(r.getPonenciasNacionales(), 0, 200));
        r.setProyectosInvestigacion(clamp(r.getProyectosInvestigacion(), 0, 100));
        r.setGruposInvestigacion(clamp(r.getGruposInvestigacion(), 0, 50));
        r.setPatentes(clamp(r.getPatentes(), 0, 50));
        r.setPremiosNacionales(clamp(r.getPremiosNacionales(), 0, 50));
        r.setPremiosInternacionales(clamp(r.getPremiosInternacionales(), 0, 50));
        r.setReconocimientos(clamp(r.getReconocimientos(), 0, 100));
    }

    private int clamp(Integer value, int min, int max) {
        if (value == null) return 0;
        return Math.max(min, Math.min(max, value));
    }
}
