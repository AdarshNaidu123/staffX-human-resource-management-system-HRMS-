package com.HRMS.Tata.Strive.HRMS.Service;

import com.HRMS.Tata.Strive.HRMS.Entity.Leave;
import com.HRMS.Tata.Strive.HRMS.Entity.Employee;
import com.HRMS.Tata.Strive.HRMS.Repository.LeaveRepository;
import com.HRMS.Tata.Strive.HRMS.Repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;

    public LeaveService(LeaveRepository leaveRepository, EmployeeRepository employeeRepository) {
        this.leaveRepository = leaveRepository;
        this.employeeRepository = employeeRepository;
    }

    public Leave applyLeave(Leave leave) {
        // If employeeId is provided (from frontend), look up and set the employee
        // relationship
        if (leave.getEmployeeId() != null && leave.getEmployee() == null) {
            Employee employee = employeeRepository.findById(leave.getEmployeeId()).orElse(null);
            if (employee != null) {
                leave.setEmployee(employee);
            }
        }

        // Set applied date if not set
        if (leave.getAppliedDate() == null) {
            leave.setAppliedDate(LocalDate.now());
        }
        // Set default status if not set
        if (leave.getStatus() == null) {
            leave.setStatus("PENDING");
        }

        return leaveRepository.save(leave);
    }

    public List<Leave> getLeavesByEmployee(Integer employeeId) {
        return leaveRepository.findByEmployeeEmployeeId(employeeId);
    }

    public List<Leave> getAllLeaves() {
        return leaveRepository.findAll();
    }

    public List<Leave> getLeavesByManager(Integer managerId) {
        return leaveRepository.findByEmployeeManagerId(managerId);
    }

    public Leave updateLeaveStatus(Integer leaveId, String status) {
        Optional<Leave> leaveOpt = leaveRepository.findById(leaveId);
        if (leaveOpt.isPresent()) {
            Leave leave = leaveOpt.get();
            leave.setStatus(status.toUpperCase());
            return leaveRepository.save(leave);
        }
        return null;
    }
}
