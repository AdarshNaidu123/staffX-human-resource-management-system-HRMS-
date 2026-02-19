package com.HRMS.Tata.Strive.HRMS.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class Employee {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer employeeId;

    private String name;
    private String email;
    private String phone;
    private String role;
    private String department;

    private LocalDate dateOfJoining;

    private String employmentStatus;

    // Additional employee details - now persisted to database
    private String dateOfBirth;

    private String address;
    private String designation;
    private Integer managerId;

    // Login credentials - stored in Login table but reference kept here
    @Transient
    @JsonIgnore
    private String loginId;
    @Transient
    @JsonIgnore
    private String loginPassword;

    // Profile photo - store as base64 string or URL
    @Column(columnDefinition = "LONGTEXT")
    private String profilePhoto;

    @ManyToOne
    @JoinColumn(name = "org_unit_id")
    @JsonIgnoreProperties({ "employees", "manager" })
    private OrgUnit orgUnit;
}
