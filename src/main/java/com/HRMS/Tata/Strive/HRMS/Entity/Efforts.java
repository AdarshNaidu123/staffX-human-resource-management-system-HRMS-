package com.HRMS.Tata.Strive.HRMS.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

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
    @JsonProperty("employeeId")
    @Transient
    private Integer employeeId;

    private String task;
    private String project;
    private Integer hours;
    private String status;
    private String month;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    @JsonIgnoreProperties({ "orgUnit", "loginId", "loginPassword" })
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
        // Set month based on workDate if not provided
        if (month == null && workDate != null) {
            month = workDate.getMonth().toString() + " " + workDate.getYear();
        } else if (month == null) {
            // Default to current month
            LocalDate now = LocalDate.now();
            month = now.getMonth().toString() + " " + now.getYear();
        }
    }
}
