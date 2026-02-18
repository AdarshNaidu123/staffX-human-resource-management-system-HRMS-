package com.HRMS.Tata.Strive.HRMS.Service;

import com.HRMS.Tata.Strive.HRMS.Entity.Employee;
import com.HRMS.Tata.Strive.HRMS.Entity.Payslip;
import com.HRMS.Tata.Strive.HRMS.Repository.EmployeeRepository;
import com.HRMS.Tata.Strive.HRMS.Repository.PayslipRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PayslipService {

    private final PayslipRepository payslipRepository;
    private final EmployeeRepository employeeRepository;

    public PayslipService(PayslipRepository payslipRepository, EmployeeRepository employeeRepository) {
        this.payslipRepository = payslipRepository;
        this.employeeRepository = employeeRepository;
    }

    public Payslip generatePayslip(Payslip payslip) {
        // If employeeId is provided (from frontend), look up and set the employee
        // relationship
        if (payslip.getEmployeeId() != null) {
            Employee employee = employeeRepository.findById(payslip.getEmployeeId()).orElse(null);
            if (employee != null) {
                payslip.setEmployee(employee);
            }
        }

        payslip.setNetSalary(
                payslip.getBasicSalary() - payslip.getDeductions());
        return payslipRepository.save(payslip);
    }

    public List<Payslip> getPayslipsByEmployee(Integer employeeId) {
        return payslipRepository.findByEmployeeEmployeeId(employeeId);
    }

    public List<Payslip> getAllPayslips() {
        return payslipRepository.findAll();
    }
}
