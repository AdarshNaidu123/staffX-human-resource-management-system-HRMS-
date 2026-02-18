package com.HRMS.Tata.Strive.HRMS.Service;

import com.HRMS.Tata.Strive.HRMS.Entity.Login;
import com.HRMS.Tata.Strive.HRMS.Repository.LoginRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class LoginService {

    private final LoginRepository loginRepository;

    public LoginService(LoginRepository loginRepository) {
        this.loginRepository = loginRepository;
    }

    public Login saveLogin(Login login) {
        return loginRepository.save(login);
    }

    public Login authenticate(String emailOrUsername, String password) {
        // First try to find by email
        Optional<Login> loginOpt = loginRepository.findByEmail(emailOrUsername);

        // If not found by email, try username
        if (loginOpt.isEmpty()) {
            loginOpt = loginRepository.findByUsername(emailOrUsername);
        }

        // If still not found, try loginIdString
        if (loginOpt.isEmpty()) {
            loginOpt = loginRepository.findByLoginIdString(emailOrUsername);
        }

        if (loginOpt.isPresent()) {
            Login login = loginOpt.get();
            // In production, use proper password hashing (BCrypt)
            String storedPassword = login.getPasswordHash() != null ? login.getPasswordHash()
                    : login.getLoginPasswordString();

            if (login.isActive() && storedPassword != null && storedPassword.equals(password)) {
                login.setLastLogin(LocalDateTime.now());
                loginRepository.save(login);
                return login;
            }
        }
        return null;
    }

    /**
     * Change password for a user
     * 
     * @param loginId         The login ID
     * @param currentPassword The current password for verification
     * @param newPassword     The new password to set
     * @return true if password was changed successfully, false otherwise
     */
    public boolean changePassword(Integer loginId, String currentPassword, String newPassword) {
        Optional<Login> loginOpt = loginRepository.findById(loginId);

        if (loginOpt.isEmpty()) {
            return false;
        }

        Login login = loginOpt.get();

        // Verify current password
        String storedPassword = login.getPasswordHash() != null ? login.getPasswordHash()
                : login.getLoginPasswordString();

        if (storedPassword == null || !storedPassword.equals(currentPassword)) {
            return false;
        }

        // Update password - use both fields for compatibility
        login.setPasswordHash(newPassword);
        login.setLoginPasswordString(newPassword);
        loginRepository.save(login);

        return true;
    }

    /**
     * Change password by email/username
     */
    public boolean changePasswordByEmail(String emailOrUsername, String currentPassword, String newPassword) {
        Optional<Login> loginOpt = loginRepository.findByEmail(emailOrUsername);

        if (loginOpt.isEmpty()) {
            loginOpt = loginRepository.findByUsername(emailOrUsername);
        }

        if (loginOpt.isEmpty()) {
            loginOpt = loginRepository.findByLoginIdString(emailOrUsername);
        }

        if (loginOpt.isEmpty()) {
            return false;
        }

        Login login = loginOpt.get();

        // Verify current password
        String storedPassword = login.getPasswordHash() != null ? login.getPasswordHash()
                : login.getLoginPasswordString();

        if (storedPassword == null || !storedPassword.equals(currentPassword)) {
            return false;
        }

        // Update password
        login.setPasswordHash(newPassword);
        login.setLoginPasswordString(newPassword);
        loginRepository.save(login);

        return true;
    }

    public Optional<Login> findByUsername(String username) {
        return loginRepository.findByUsername(username);
    }

    public Optional<Login> findByEmail(String email) {
        return loginRepository.findByEmail(email);
    }

    public Optional<Login> findByLoginId(String loginId) {
        return loginRepository.findByLoginIdString(loginId);
    }
}
