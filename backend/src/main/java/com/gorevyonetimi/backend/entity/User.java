package com.gorevyonetimi.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data // Lombok kütüphanesi sayesinde Getter, Setter ve toString kodları arka planda otomatik yazılır.
@NoArgsConstructor
@AllArgsConstructor
@Entity // Bu sınıfın veritabanında bir tabloya dönüşeceğini söyler.
@Table(name = "users") // PostgreSQL'de "user" kelimesi özel bir komut olduğu için tablo adını "users" yapıyoruz.
public class User {

    @Id // Bu sütunun Primary Key (Birincil Anahtar) olduğunu belirtir.
    @GeneratedValue(strategy = GenerationType.IDENTITY) // ID'nin 1, 2, 3 diye otomatik artmasını sağlar.
    private Long id;

    @Column(nullable = false, unique = true) // Boş bırakılamaz ve sistemde eşsiz olmalı (Aynı kullanıcı adından iki tane olamaz).
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role; // Kullanıcının yetkisi: "USER" veya "ADMIN" olacak.
}