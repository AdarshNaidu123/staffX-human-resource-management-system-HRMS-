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
public class Efforts {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer effortId;

    private LocalDate workDate;
    private Integer hoursWorked;
    private String taskDescription;

    // Frontend compatibility fields
    private String task;
    private String project;
    private Integer hours;
    private String status;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    @ManyToOne
    @JoinColumn(name = "org_unit_id")
    private OrgUnit orgUnit;

    // Helper method to map frontend fields to entity fields
    @PrePersist
    public void mapFrontendFields() {
        if (task != null && taskDescription == null) {
            taskDescription = task;
        }
        if (hours != null && hoursWorked == null) {
            hoursWorked = hours;
        }
        if (workDate == null) {
            workDate = LocalDate.now();
        }
        if (status == null) {
            status = "PENDING";
        }
    }
}
