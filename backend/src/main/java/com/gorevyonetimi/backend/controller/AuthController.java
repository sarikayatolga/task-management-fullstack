package com.gorevyonetimi.backend.controller;

import com.gorevyonetimi.backend.dto.AuthRequest;
import com.gorevyonetimi.backend.dto.JwtResponse;
import com.gorevyonetimi.backend.entity.User;
import com.gorevyonetimi.backend.repository.UserRepository;
import com.gorevyonetimi.backend.security.JwtUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173") // React'in bu kapıya gelmesine izin veriyoruz! (CORS ayarı)
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Autowired
    private JwtUtils jwtUtils;

    // KULLANICI KAYIT OLMA (REGISTER) API'Sİ
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody AuthRequest signUpRequest) {
        // Kullanıcı adı daha önce alınmış mı kontrol et
        if (userRepository.findByUsername(signUpRequest.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body("Hata: Bu kullanıcı adı zaten alınmış!");
        }

        // Yeni kullanıcı oluştur ve şifreyi BCRYPT ile şifrele (Hash)
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));
        user.setRole("USER"); // Varsayılan olarak herkes normal kullanıcı (USER)

        // Veritabanına kaydet
        userRepository.save(user);

        return ResponseEntity.ok("Kullanıcı başarıyla kaydedildi!");
    }

    // KULLANICI GİRİŞ YAPMA (LOGIN) API'Sİ
    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody AuthRequest loginRequest) {

        // Spring Security, veritabanına bakıp kullanıcı adı ve şifreyi kontrol eder
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // Şifre doğruysa JWT Biletini üret
        String jwt = jwtUtils.generateJwtToken(authentication);

        // Giriş yapan kullanıcının veritabanındaki rolünü öğren
        User user = userRepository.findByUsername(loginRequest.getUsername()).get();

        // React'e Token'ı (Bileti) ve bilgileri gönder
        return ResponseEntity.ok(new JwtResponse(jwt, user.getUsername(), user.getRole()));
    }
}