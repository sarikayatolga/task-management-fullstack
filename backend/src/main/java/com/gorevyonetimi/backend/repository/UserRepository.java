package com.gorevyonetimi.backend.repository;

import com.gorevyonetimi.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Spring Boot'un büyüsü: Sadece metodun adını İngilizce kurallarına göre yazıyoruz,
    // o arka planda "SELECT * FROM users WHERE username = ?" SQL kodunu kendi oluşturuyor!
    Optional<User> findByUsername(String username);

}