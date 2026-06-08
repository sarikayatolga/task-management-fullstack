package com.gorevyonetimi.backend.dto;

import lombok.Data;

@Data
public class TaskRequest {
    private String title;
    private String description;
    private String dueDate; // yyyy-MM-ddTHH:mm formatında gelecek
}