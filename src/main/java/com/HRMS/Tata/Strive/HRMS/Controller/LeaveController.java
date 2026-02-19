package com.HRMS.Tata.Strive.HRMS.Controller;

import com.HRMS.Tata.Strive.HRMS.Entity.Leave;
import com.HRMS.Tata.Strive.HRMS.Service.LeaveService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping
    public Leave applyLeave(@RequestBody Leave leave) {
        return leaveService.applyLeave(leave);
    }

    @GetMapping("/employee/{employeeId}")
    public List<Leave> getLeavesByEmployee(@PathVariable Integer employeeId) {
        return leaveService.getLeavesByEmployee(employeeId);
    }

    @GetMapping
    public List<Leave> getAllLeaves() {
        return leaveService.getAllLeaves();
    }

    @GetMapping("/manager/{managerId}")
    public List<Leave> getLeavesByManager(@PathVariable Integer managerId) {
        return leaveService.getLeavesByManager(managerId);
    }

    @PutMapping("/{id}")
    public Leave updateLeaveStatus(@PathVariable("id") Integer id, @RequestBody Map<String, String> request) {
        String status = request.get("status");
        return leaveService.updateLeaveStatus(id, status);
    }
}
