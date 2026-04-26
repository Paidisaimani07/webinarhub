package com.webinar.repository;

import com.webinar.entity.Registration;
import com.webinar.entity.Webinar;
import com.webinar.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    List<Registration> findByWebinar(Webinar webinar);
    List<Registration> findByUser(User user);
    Optional<Registration> findByUserAndWebinar(User user, Webinar webinar);
    long countByWebinar(Webinar webinar);
}
