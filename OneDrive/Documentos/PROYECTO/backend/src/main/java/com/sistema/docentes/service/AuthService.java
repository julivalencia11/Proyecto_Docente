package com.sistema.docentes.service;

import com.sistema.docentes.dto.AuthRequest;
import com.sistema.docentes.dto.AuthResponse;
import com.sistema.docentes.dto.RegisterRequest;
import com.sistema.docentes.dto.UserDTO;
import com.sistema.docentes.model.Role;
import com.sistema.docentes.model.User;
import com.sistema.docentes.repository.UserRepository;
import com.sistema.docentes.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private AuthenticationManager authenticationManager;
    @Autowired private JwtUtil jwtUtil;

    public User register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("El correo electrónico ya está registrado. Intenta iniciar sesión.");
        }
        if (request.getCedula() != null && !request.getCedula().isBlank()
                && userRepository.existsByCedula(request.getCedula())) {
            throw new RuntimeException("La cédula " + request.getCedula() + " ya está registrada. Si ya tienes cuenta, inicia sesión.");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setCedula(request.getCedula());
        user.setTelefono(request.getTelefono());
        user.setMunicipio(request.getMunicipio());
        user.setDepartamento(request.getDepartamento());
        user.setPais(request.getPais() != null ? request.getPais() : "Colombia");
        user.setRole(Role.ASPIRANTE);
        user.setActivo(true);

        return userRepository.save(user);
    }

    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String token = jwtUtil.generateToken(userDetails);

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("User not found"));

        return new AuthResponse(token, UserDTO.from(user));
    }
}
