package com.sistema.docentes.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.stream.Collectors;

@Service
public class PdfService {

    public String extractText(MultipartFile file) {
        String filename = file.getOriginalFilename();
        if (filename != null && filename.toLowerCase().endsWith(".docx")) {
            return extractFromDocx(file);
        }
        return extractFromPdf(file);
    }

    private String extractFromPdf(MultipartFile file) {
        try (InputStream is = file.getInputStream();
             PDDocument document = Loader.loadPDF(is.readAllBytes())) {

            PDFTextStripper stripper = new PDFTextStripper();
            String text = stripper.getText(document);
            return clean(text);

        } catch (IOException e) {
            throw new RuntimeException("Error reading PDF: " + e.getMessage(), e);
        }
    }

    private String extractFromDocx(MultipartFile file) {
        try (InputStream is = file.getInputStream();
             XWPFDocument doc = new XWPFDocument(is)) {

            String text = doc.getParagraphs().stream()
                .map(XWPFParagraph::getText)
                .collect(Collectors.joining(" "));
            return clean(text);

        } catch (IOException e) {
            throw new RuntimeException("Error reading DOCX: " + e.getMessage(), e);
        }
    }

    /**
     * Extrae texto directamente desde bytes — usado en reAnalyze para releer el CV guardado.
     */
    public String extractTextFromBytes(byte[] bytes, String fileName) {
        if (fileName != null && fileName.toLowerCase().endsWith(".docx")) {
            try (InputStream is = new java.io.ByteArrayInputStream(bytes);
                 XWPFDocument doc = new XWPFDocument(is)) {
                String text = doc.getParagraphs().stream()
                    .map(XWPFParagraph::getText)
                    .collect(Collectors.joining(" "));
                return clean(text);
            } catch (IOException e) {
                throw new RuntimeException("Error reading DOCX bytes: " + e.getMessage(), e);
            }
        } else {
            try (PDDocument document = Loader.loadPDF(bytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                return clean(stripper.getText(document));
            } catch (IOException e) {
                throw new RuntimeException("Error reading PDF bytes: " + e.getMessage(), e);
            }
        }
    }

    private String clean(String text) {
        return text.replaceAll("\\u0000", "")
                   .replaceAll("\\s+", " ")
                   .trim();
    }
}
