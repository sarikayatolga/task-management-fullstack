package com.gorevyonetimi.backend.controller;

import com.gorevyonetimi.backend.dto.TaskRequest;
import com.gorevyonetimi.backend.entity.Task;
import com.gorevyonetimi.backend.entity.User;
import com.gorevyonetimi.backend.repository.TaskRepository;
import com.gorevyonetimi.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173") // React'ten gelen isteklere izin ver
public class TaskController {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    // JWT Biletinden giriş yapmış kullanıcıyı otomatik bulan yardımcı metod
    private User getAuthenticatedUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));
    }

    // 1. GÖREVLERİ LİSTELE (Sadece kendi görevlerini veya Admin ise herkesinkini görür)
    @GetMapping
    public List<Task> getTasks() {
        User user = getAuthenticatedUser();

        // Admin yetkisi kontrolü
        if (user.getRole().equals("ADMIN")) {
            return taskRepository.findAll();
        }
        // Normal kullanıcıysa sadece kendi ID'sine ait görevler döner
        return taskRepository.findByUserId(user.getId());
    }

    // 2. YENİ GÖREV EKLE
    @PostMapping
    public Task addTask(@RequestBody TaskRequest request) {
        User user = getAuthenticatedUser();

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus("YAPILACAK");
        task.setUser(user);

        // DÜZELTİLEN KISIM BURASI (setDueData yerine setDueDate yazıldı)
        if (request.getDueDate() != null && !request.getDueDate().isEmpty()) {
            task.setDueDate(java.time.LocalDateTime.parse(request.getDueDate()));
        }

        return taskRepository.save(task);
    }

    // 3. GÖREV SİL
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable Long id) {
        taskRepository.deleteById(id);
        return ResponseEntity.ok("Görev başarıyla silindi");
    }

    // 4. GÖREV DURUMUNU GÜNCELLE (Tamamla / Geri Al)
    @PutMapping("/{id}")
    public ResponseEntity<?> updateTaskStatus(@PathVariable Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Görev bulunamadı"));

        // Eğer görev "YAPILACAK" ise "TAMAMLANDI" yap, değilse geri "YAPILACAK" yap
        if (task.getStatus().equals("YAPILACAK")) {
            task.setStatus("TAMAMLANDI");
        } else {
            task.setStatus("YAPILACAK");
        }

        taskRepository.save(task);
        return ResponseEntity.ok("Görev durumu güncellendi");
    }
}