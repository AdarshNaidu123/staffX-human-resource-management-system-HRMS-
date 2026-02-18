package com.HRMS.Tata.Strive.HRMS.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Login {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer loginId;

    private String username;
    private String email;
    private String passwordHash;
    private String role; // hr, manager, employee
    private LocalDateTime lastLogin;
    private boolean isActive;

    // Frontend compatibility - also store loginId/loginPassword
    private String loginIdString;
    private String loginPasswordString;

    @OneToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @PrePersist
    public void init() {
        if (isActive == false) {
            isActive = true;
        }
    }
}
