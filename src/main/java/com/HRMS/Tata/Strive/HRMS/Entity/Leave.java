package com.HRMS.Tata.Strive.HRMS.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "employee_leave")
public class Leave {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer leaveId;

    private String leaveType;
    private LocalDate startDate;
    private LocalDate endDate;
    private String reason;
    private String status;
    private LocalDate appliedDate;

    // Frontend compatibility fields
    @Transient
    private Integer employeeId;

    // For HR/Manager view - store employee name
    private String employeeName;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    // Helper method to map frontend fields
    @PrePersist
    public void mapFrontendFields() {
        if (appliedDate == null) {
            appliedDate = LocalDate.now();
        }
        if (status == null) {
            status = "PENDING";
        }
    }
}
