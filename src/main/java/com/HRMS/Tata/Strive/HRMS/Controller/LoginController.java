package com.HRMS.Tata.Strive.HRMS.Controller;

import com.HRMS.Tata.Strive.HRMS.Entity.Login;
import com.HRMS.Tata.Strive.HRMS.Service.LoginService;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/login")
@CrossOrigin
public class LoginController {

    private final LoginService loginService;

    public LoginController(LoginService loginService) {
        this.loginService = loginService;
    }

    @PostMapping
    public Login createLogin(@RequestBody Login login) {
        return loginService.saveLogin(login);
    }

    @PostMapping("/authenticate")
    public Map<String, Object> authenticate(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        String role = credentials.get("role");

        Map<String, Object> response = new HashMap<>();

        // Try to find login by username (email)
        Login login = loginService.authenticate(email, password);

        if (login != null) {
            response.put("success", true);
            // If there's an associated employee, use that data
            if (login.getEmployee() != null) {
                response.put("id", login.getEmployee().getEmployeeId());
                response.put("email", login.getEmployee().getEmail());
                response.put("name", login.getEmployee().getName());
                response.put("profilePhoto", login.getEmployee().getProfilePhoto());
                response.put("role",
                        login.getEmployee().getRole() != null ? login.getEmployee().getRole() : "employee");
            } else {
                // For HR/Manager users without employee record - always use numeric loginId
                response.put("id", login.getLoginId());
                response.put("email", login.getEmail());
                response.put("name", login.getUsername() != null ? login.getUsername() : login.getEmail());
                response.put("profilePhoto", null);
                response.put("role", login.getRole() != null ? login.getRole() : role);
            }
            // Always include numeric loginId for fallback
            response.put("loginId", login.getLoginId());
        } else {
            response.put("success", false);
            response.put("message", "Invalid credentials");
        }

        return response;
    }

    /**
     * Change password endpoint
     * Requires email/username, current password, and new password
     */
    @PostMapping("/change-password")
    public Map<String, Object> changePassword(@RequestBody Map<String, String> passwordData) {
        String emailOrUsername = passwordData.get("emailOrUsername");
        String currentPassword = passwordData.get("currentPassword");
        String newPassword = passwordData.get("newPassword");

        Map<String, Object> response = new HashMap<>();

        boolean success = loginService.changePasswordByEmail(emailOrUsername, currentPassword, newPassword);

        if (success) {
            response.put("success", true);
            response.put("message", "Password changed successfully");
        } else {
            response.put("success", false);
            response.put("message", "Invalid current password or user not found");
        }

        return response;
    }

    @GetMapping("/{username}")
    public Login getLogin(@PathVariable String username) {
        return loginService.findByUsername(username).orElse(null);
    }
}
