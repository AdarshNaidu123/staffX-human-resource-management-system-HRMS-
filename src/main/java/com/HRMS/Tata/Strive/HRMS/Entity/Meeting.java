package com.HRMS.Tata.Strive.HRMS.Entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Meeting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer meetingId;

    private String meetingTitle;
    private LocalDate meetingDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private String meetingLink;

    // Frontend compatibility fields
    private String title;
    private String description;
    private String date;
    private String startTimeStr;
    private String endTimeStr;
    private String meetLink;
    private String createdBy;
    private String userRole;
    private String[] attendees;

    // Helper method to map frontend fields to entity fields
    @PrePersist
    public void mapFrontendFields() {
        if (title != null && meetingTitle == null) {
            meetingTitle = title;
        }
        if (date != null && meetingDate == null) {
            meetingDate = LocalDate.parse(date);
        }
        if (startTimeStr != null && startTime == null) {
            startTime = LocalTime.parse(startTimeStr);
        }
        if (endTimeStr != null && endTime == null) {
            endTime = LocalTime.parse(endTimeStr);
        }
        if (meetLink != null && meetingLink == null) {
            meetingLink = meetLink;
        }
    }
}
