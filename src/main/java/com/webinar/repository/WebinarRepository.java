package com.webinar.repository;

import com.webinar.entity.Webinar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface WebinarRepository extends JpaRepository<Webinar, Long> {
    List<Webinar> findByStatus(String status);
    List<Webinar> findByStartTimeAfter(LocalDateTime dateTime);
    List<Webinar> findByStartTimeBefore(LocalDateTime dateTime);
    List<Webinar> findByTitleContainingIgnoreCase(String keyword);
}
