package com.sistema.docentes.config;

import com.sistema.docentes.model.Convocatoria;
import com.sistema.docentes.model.Role;
import com.sistema.docentes.model.User;
import com.sistema.docentes.repository.ConvocatoriaRepository;
import com.sistema.docentes.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements ApplicationRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private ConvocatoriaRepository convocatoriaRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        createAdminUser();
        createSampleConvocatorias();
    }

    private void createAdminUser() {
        if (userRepository.existsByEmail("admin@ucaldas.edu.co")) return;

        User admin = new User();
        admin.setFirstName("Admin");
        admin.setLastName("Universidad");
        admin.setEmail("admin@ucaldas.edu.co");
        admin.setPassword(passwordEncoder.encode("Admin1234"));
        admin.setCedula("000000000");
        admin.setDepartamento("Vicerrectoría Académica");
        admin.setMunicipio("Manizales");
        admin.setPais("Colombia");
        admin.setRole(Role.ADMIN);
        admin.setActivo(true);
        userRepository.save(admin);
        System.out.println("✓ Admin user created: admin@ucaldas.edu.co / Admin1234");
    }

    private void createSampleConvocatorias() {
        if (convocatoriaRepository.count() > 0) return;

        Convocatoria c1 = new Convocatoria();
        c1.setTitulo("Docente Ocasional — Ingeniería de Sistemas y Computación");
        c1.setDescripcion(
            "Se requiere profesional con experiencia en programación, algoritmos y estructuras de datos. " +
            "Perfil docente con conocimiento en Java, Python o lenguajes de backend. " +
            "Deseable experiencia en proyectos de investigación y publicaciones académicas en el área de software."
        );
        c1.setDepartamento("Ingeniería de Sistemas y Computación");
        c1.setFechaInicio(LocalDateTime.now());
        c1.setFechaCierre(LocalDateTime.now().plusMonths(2));
        c1.setPuntajeMinimo(60);
        c1.setPlazas(2);
        c1.setActiva(true);
        convocatoriaRepository.save(c1);

        Convocatoria c2 = new Convocatoria();
        c2.setTitulo("Docente de Cátedra — Ciencias Básicas (Matemáticas y Física)");
        c2.setDescripcion(
            "Se requiere docente para enseñanza de Cálculo, Álgebra Lineal y Física General. " +
            "El candidato debe contar con maestría o doctorado en ciencias exactas, física o matemáticas aplicadas. " +
            "Se valorará experiencia en investigación en modelamiento matemático o física computacional."
        );
        c2.setDepartamento("Ciencias Exactas y Naturales");
        c2.setFechaInicio(LocalDateTime.now());
        c2.setFechaCierre(LocalDateTime.now().plusMonths(3));
        c2.setPuntajeMinimo(70);
        c2.setPlazas(1);
        c2.setActiva(true);
        convocatoriaRepository.save(c2);

        Convocatoria c3 = new Convocatoria();
        c3.setTitulo("Profesor Asistente — Facultad de Administración de Empresas");
        c3.setDescripcion(
            "Convocatoria para docente en áreas de Gestión Empresarial, Emprendimiento y Marketing Digital. " +
            "Perfil con experiencia en consultoría empresarial o investigación en gestión organizacional. " +
            "Se requiere mínimo maestría y experiencia demostrable en el sector empresarial colombiano."
        );
        c3.setDepartamento("Administración de Empresas");
        c3.setFechaInicio(LocalDateTime.now());
        c3.setFechaCierre(LocalDateTime.now().plusMonths(2).plusWeeks(2));
        c3.setPuntajeMinimo(65);
        c3.setPlazas(3);
        c3.setActiva(true);
        convocatoriaRepository.save(c3);

        System.out.println("✓ 3 sample convocatorias created");
    }
}
