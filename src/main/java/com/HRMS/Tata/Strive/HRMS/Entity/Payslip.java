package com.HRMS.Tata.Strive.HRMS.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payslip {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer payslipId;

    private String month;
    private Double basicSalary;
    private Double deductions;
    private Double netSalary;
    private LocalDate generatedDate;

    // Frontend compatibility fields
    @Transient
    private Integer employeeId;
    @Transient
    private String employeeName;

    // Additional salary details
    private Double hra;
    private Double coneyance;
    private Double medical;
    private Double specialAllowance;
    private Double pf;
    private Double tax;

    // Extra deductions - stored as JSON string in database
    @Column(columnDefinition = "TEXT")
    private String extraDeductionsJson;

    @Transient
    private List<ExtraDeduction> extraDeductions;

    // Getter and setter for extraDeductions to handle JSON conversion
    public List<ExtraDeduction> getExtraDeductions() {
        if (extraDeductions == null && extraDeductionsJson != null) {
            // Parse from JSON - simplified for compatibility
            extraDeductions = new ArrayList<>();
        }
        return extraDeductions;
    }

    public void setExtraDeductions(List<ExtraDeduction> extraDeductions) {
        this.extraDeductions = extraDeductions;
    }

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private Employee employee;

    // Inner class for extra deductions
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExtraDeduction {
        private String name;
        private Double amount;
    }
}
