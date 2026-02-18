package com.HRMS.Tata.Strive.HRMS.Service;

import com.HRMS.Tata.Strive.HRMS.Entity.Employee;
import com.HRMS.Tata.Strive.HRMS.Entity.Login;
import com.HRMS.Tata.Strive.HRMS.Repository.EmployeeRepository;
import com.HRMS.Tata.Strive.HRMS.Repository.LoginRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final LoginRepository loginRepository;

    public EmployeeService(EmployeeRepository employeeRepository, LoginRepository loginRepository) {
        this.employeeRepository = employeeRepository;
        this.loginRepository = loginRepository;
    }

    // CREATE
    public Employee saveEmployee(Employee employee) {
        try {
            // Debug logging
            System.out.println("=== Saving Employee ===");
            System.out.println("Name: " + employee.getName());
            System.out.println("Email: " + employee.getEmail());
            System.out.println("Phone: " + employee.getPhone());
            System.out.println("Role: " + employee.getRole());
            System.out.println("Department: " + employee.getDepartment());
            System.out.println("Date of Joining: " + employee.getDateOfJoining());
            System.out.println("Employment Status: " + employee.getEmploymentStatus());

            // Set default employment status if not provided
            if (employee.getEmploymentStatus() == null || employee.getEmploymentStatus().isEmpty()) {
                employee.setEmploymentStatus("Active");
            }

            // Save the employee
            Employee savedEmployee = employeeRepository.save(employee);
            System.out.println("Employee saved successfully with ID: " + savedEmployee.getEmployeeId());

            // Create Login record if loginId and loginPassword are provided
            String loginId = employee.getLoginId();
            String loginPassword = employee.getLoginPassword();

            if (loginId != null && !loginId.isEmpty() && loginPassword != null && !loginPassword.isEmpty()) {
                System.out.println("Creating login credentials for employee...");

                Login login = new Login();
                login.setUsername(employee.getName());
                login.setEmail(employee.getEmail());
                login.setLoginIdString(loginId);
                login.setLoginPasswordString(loginPassword);
                login.setPasswordHash(loginPassword);
                login.setRole(employee.getRole() != null ? employee.getRole() : "employee");
                login.setActive(true);
                login.setEmployee(savedEmployee);

                loginRepository.save(login);
                System.out.println("Login credentials created successfully!");
            }

            return savedEmployee;
        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException("Failed to save employee: " + e.getMessage(), e);
        }
    }

    // READ - ALL
    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // READ - BY ID
    public Employee getEmployeeById(Integer id) {
        return employeeRepository.findById(id).orElse(null);
    }

    // UPDATE
    public Employee updateEmployee(Integer id, Employee updatedEmployee) {

        Employee existingEmployee = employeeRepository.findById(id).orElse(null);

        if (existingEmployee != null) {
            // Update all fields including the new ones
            existingEmployee.setName(updatedEmployee.getName());
            // Email is intentionally not updated to maintain data integrity
            // existingEmployee.setEmail(updatedEmployee.getEmail());
            existingEmployee.setPhone(updatedEmployee.getPhone());
            existingEmployee.setRole(updatedEmployee.getRole());
            existingEmployee.setDepartment(updatedEmployee.getDepartment());
            existingEmployee.setEmploymentStatus(updatedEmployee.getEmploymentStatus());
            existingEmployee.setDateOfJoining(updatedEmployee.getDateOfJoining());

            // Update additional fields
            existingEmployee.setDateOfBirth(updatedEmployee.getDateOfBirth());
            existingEmployee.setAddress(updatedEmployee.getAddress());
            existingEmployee.setDesignation(updatedEmployee.getDesignation());
            existingEmployee.setManagerId(updatedEmployee.getManagerId());
            existingEmployee.setProfilePhoto(updatedEmployee.getProfilePhoto());

            return employeeRepository.save(existingEmployee);
        }

        return null;
    }

    /**
     * Update employee login credentials (password) - for HR to manage
     */
    public boolean updateEmployeePassword(Integer employeeId, String newPassword) {
        Optional<Employee> employeeOpt = employeeRepository.findById(employeeId);

        if (employeeOpt.isEmpty()) {
            return false;
        }

        // Find associated login and update password
        Optional<Login> loginOpt = loginRepository.findByEmployee_EmployeeId(employeeId);

        if (loginOpt.isPresent()) {
            Login login = loginOpt.get();
            login.setPasswordHash(newPassword);
            login.setLoginPasswordString(newPassword);
            loginRepository.save(login);
            return true;
        }

        return false;
    }

    // DELETE
    public void deleteEmployee(Integer id) {
        employeeRepository.deleteById(id);
    }
}
