package com.HRMS.Tata.Strive.HRMS.Service;

import com.HRMS.Tata.Strive.HRMS.Entity.Efforts;
import com.HRMS.Tata.Strive.HRMS.Entity.Employee;
import com.HRMS.Tata.Strive.HRMS.Repository.EffortsRepository;
import com.HRMS.Tata.Strive.HRMS.Repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EffortsService {

    private final EffortsRepository effortsRepository;
    private final EmployeeRepository employeeRepository;

    public EffortsService(EffortsRepository effortsRepository, EmployeeRepository employeeRepository) {
        this.effortsRepository = effortsRepository;
        this.employeeRepository = employeeRepository;
    }

    public Efforts saveEffort(Efforts efforts) {
        // If employeeId is provided, fetch and set the employee
        if (efforts.getEmployee() == null && efforts.getEmployeeId() != null) {
            Optional<Employee> employeeOpt = employeeRepository.findById(efforts.getEmployeeId());
            if (employeeOpt.isPresent()) {
                efforts.setEmployee(employeeOpt.get());
            }
        }
        return effortsRepository.save(efforts);
    }

    public List<Efforts> getEffortsByEmployee(Integer employeeId) {
        return effortsRepository.findByEmployeeEmployeeId(employeeId);
    }

    public List<Efforts> getAllEfforts() {
        return effortsRepository.findAll();
    }

    public List<Efforts> getEffortsByManager(Integer managerId) {
        return effortsRepository.findByEmployeeManagerId(managerId);
    }

    public Efforts updateEffortStatus(Integer id, String status) {
        Optional<Efforts> effortOpt = effortsRepository.findById(id);
        if (effortOpt.isPresent()) {
            Efforts effort = effortOpt.get();
            effort.setStatus(status);
            return effortsRepository.save(effort);
        }
        throw new RuntimeException("Effort not found with id: " + id);
    }
}
