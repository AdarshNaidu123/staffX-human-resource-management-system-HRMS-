package com.HRMS.Tata.Strive.HRMS.Service;

import com.HRMS.Tata.Strive.HRMS.Entity.Employee;
import com.HRMS.Tata.Strive.HRMS.Entity.ProjectUpdate;
import com.HRMS.Tata.Strive.HRMS.Repository.EmployeeRepository;
import com.HRMS.Tata.Strive.HRMS.Repository.ProjectUpdateRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectUpdateService {

    private final ProjectUpdateRepository projectUpdateRepository;
    private final EmployeeRepository employeeRepository;

    public ProjectUpdateService(ProjectUpdateRepository projectUpdateRepository,
            EmployeeRepository employeeRepository) {
        this.projectUpdateRepository = projectUpdateRepository;
        this.employeeRepository = employeeRepository;
    }

    public ProjectUpdate saveUpdate(ProjectUpdate update) {
        // If employeeId is provided (from frontend), look up and set the employee
        // relationship
        if (update.getEmployeeId() != null && update.getEmployee() == null) {
            Employee employee = employeeRepository.findById(update.getEmployeeId()).orElse(null);
            if (employee != null) {
                update.setEmployee(employee);
            }
        }
        return projectUpdateRepository.save(update);
    }

    public List<ProjectUpdate> getUpdatesByEmployee(Integer employeeId) {
        return projectUpdateRepository.findByEmployeeEmployeeId(employeeId);
    }

    public List<ProjectUpdate> getAllUpdates() {
        return projectUpdateRepository.findAll();
    }
}
