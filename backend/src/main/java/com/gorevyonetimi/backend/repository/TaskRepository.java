package com.gorevyonetimi.backend.repository;

import com.gorevyonetimi.backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    // Spring Boot büyüsü: Veritabanına "Bana şu kullanıcı ID'sine ait görevleri getir" der.
    List<Task> findByUserId(Long userId);
}