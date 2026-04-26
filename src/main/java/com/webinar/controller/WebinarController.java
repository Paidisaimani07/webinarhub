package com.webinar.controller;

import com.webinar.entity.Registration;
import com.webinar.entity.User;
import com.webinar.entity.Webinar;
import com.webinar.repository.RegistrationRepository;
import com.webinar.repository.UserRepository;
import com.webinar.repository.WebinarRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import jakarta.annotation.PostConstruct;

import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.util.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class WebinarController {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private WebinarRepository webinarRepository;

    @Autowired
    private RegistrationRepository registrationRepository;

    // Initialize with sample data
    @PostConstruct
    public void initializeData() {
        try {
            // Check if admin user exists, if not create it
            try {
                if (!userRepository.existsByEmail("mohansai@example.com")) {
                    User adminUser = new User();
                    adminUser.setFirstName("Mohan");
                    adminUser.setLastName("Sai");
                    adminUser.setEmail("mohansai@example.com");
                    adminUser.setPassword("mohansai@123");
                    adminUser.setRole("ADMIN");
                    adminUser.setEnabled(true);
                    userRepository.save(adminUser);
                    System.out.println("Admin user created successfully");
                }
            } catch (Exception e) {
                System.err.println("Error creating admin user: " + e.getMessage());
            }

            // Check if sample user exists, if not create it
            try {
                if (!userRepository.existsByEmail("john.doe@example.com")) {
                    User sampleUser = new User();
                    sampleUser.setFirstName("John");
                    sampleUser.setLastName("Doe");
                    sampleUser.setEmail("john.doe@example.com");
                    sampleUser.setPassword("password");
                    sampleUser.setRole("USER");
                    sampleUser.setEnabled(true);
                    userRepository.save(sampleUser);
                    System.out.println("Sample user created successfully");
                }
            } catch (Exception e) {
                System.err.println("Error creating sample user: " + e.getMessage());
            }

            // Create sample webinars if none exist
            try {
                List<Webinar> existingWebinars = webinarRepository.findAll();
                if (existingWebinars.isEmpty()) {
                    Webinar webinar1 = new Webinar();
                    webinar1.setTitle("Introduction to React Development");
                    webinar1.setDescription("Learn the fundamentals of React including components, props, state, and hooks.");
                    webinar1.setInstructorName("Sarah Johnson");
                    webinar1.setStartTime(LocalDateTime.now().plusDays(1));
                    webinar1.setEndTime(LocalDateTime.now().plusDays(1).plusHours(2));
                    webinar1.setStatus("UPCOMING");
                    webinar1.setMaxParticipants(100);
                    webinar1.setCurrentParticipants(0);
                    webinar1.setPaid(false);
                    webinar1.setCreatedAt(LocalDateTime.now());
                    webinarRepository.save(webinar1);

                    Webinar webinar2 = new Webinar();
                    webinar2.setTitle("Advanced JavaScript Patterns");
                    webinar2.setDescription("Deep dive into advanced JavaScript patterns and best practices.");
                    webinar2.setInstructorName("Michael Chen");
                    webinar2.setStartTime(LocalDateTime.now().plusDays(2));
                    webinar2.setEndTime(LocalDateTime.now().plusDays(2).plusHours(2));
                    webinar2.setStatus("UPCOMING");
                    webinar2.setMaxParticipants(75);
                    webinar2.setCurrentParticipants(0);
                    webinar2.setPaid(true);
                    webinar2.setPrice(new java.math.BigDecimal("29.99"));
                    webinar2.setCreatedAt(LocalDateTime.now());
                    webinarRepository.save(webinar2);

                    Webinar webinar3 = new Webinar();
                    webinar3.setTitle("CSS Grid and Flexbox Mastery");
                    webinar3.setDescription("Master modern CSS layout techniques with Grid and Flexbox.");
                    webinar3.setInstructorName("Emily Davis");
                    webinar3.setStartTime(LocalDateTime.now().minusDays(1));
                    webinar3.setEndTime(LocalDateTime.now().minusDays(1).plusHours(2));
                    webinar3.setStatus("COMPLETED");
                    webinar3.setMaxParticipants(50);
                    webinar3.setCurrentParticipants(0);
                    webinar3.setPaid(false);
                    webinar3.setCreatedAt(LocalDateTime.now().minusDays(2));
                    webinarRepository.save(webinar3);
                    
                    System.out.println("Sample webinars created successfully");
                }
            } catch (Exception e) {
                System.err.println("Error creating sample webinars: " + e.getMessage());
            }
            
            System.out.println("Data initialization completed successfully");
        } catch (Exception e) {
            System.err.println("Error during data initialization: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            String dbPassword = userOpt.get().getPassword();
            boolean isMatch = false;
            if (dbPassword != null && dbPassword.startsWith("$2a$")) {
                org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder encoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
                isMatch = encoder.matches(password, dbPassword);
            } else {
                isMatch = password.equals(dbPassword);
            }
            
            if (isMatch) {
                User user = userOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("token", "jwt-token-" + user.getId());
                response.put("type", "Bearer");
                response.put("user", Map.of(
                    "id", user.getId(),
                    "firstName", user.getFirstName(),
                    "lastName", user.getLastName(),
                    "email", user.getEmail(),
                    "role", user.getRole(),
                    "enabled", user.isEnabled()
                ));
                return ResponseEntity.ok(response);
            }
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid credentials"));
    }

    @PostMapping("/auth/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        Optional<User> adminUserOpt = userRepository.findByEmail(email);
        if (adminUserOpt.isPresent() && "ADMIN".equals(adminUserOpt.get().getRole())) {
            String dbPassword = adminUserOpt.get().getPassword();
            boolean isMatch = false;
            if (dbPassword != null && dbPassword.startsWith("$2a$")) {
                org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder encoder = new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();
                isMatch = encoder.matches(password, dbPassword);
            } else {
                isMatch = password.equals(dbPassword);
            }
            
            if (isMatch) {
                User adminUser = adminUserOpt.get();
                Map<String, Object> response = new HashMap<>();
                response.put("token", "admin-jwt-token-" + adminUser.getId());
                response.put("type", "Bearer");
                response.put("user", Map.of(
                    "id", adminUser.getId(),
                    "firstName", adminUser.getFirstName(),
                    "lastName", adminUser.getLastName(),
                    "email", adminUser.getEmail(),
                    "role", "ADMIN",
                    "enabled", adminUser.isEnabled()
                ));
                return ResponseEntity.ok(response);
            }
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Invalid admin credentials"));
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> userData) {
        String email = userData.get("email");
        String password = userData.get("password");
        String firstName = userData.get("firstName");
        String lastName = userData.get("lastName");
        
        // Check if user already exists
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "User already exists"));
        }
        
        // Create new user
        User newUser = new User();
        newUser.setFirstName(firstName);
        newUser.setLastName(lastName);
        newUser.setEmail(email);
        newUser.setPassword(password); // Plain text password
        newUser.setRole("USER");
        newUser.setEnabled(true);
        
        User savedUser = userRepository.save(newUser);
        
        Map<String, Object> response = new HashMap<>();
        response.put("token", "jwt-token-" + savedUser.getId());
        response.put("type", "Bearer");
        response.put("user", Map.of(
            "id", savedUser.getId(),
            "firstName", savedUser.getFirstName(),
            "lastName", savedUser.getLastName(),
            "email", savedUser.getEmail(),
            "role", savedUser.getRole(),
            "enabled", savedUser.isEnabled()
        ));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/debug/users")
    public ResponseEntity<?> debugUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> debugInfo = new ArrayList<>();
        for (User user : users) {
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("email", user.getEmail());
            userInfo.put("firstName", user.getFirstName());
            userInfo.put("lastName", user.getLastName());
            userInfo.put("role", user.getRole());
            userInfo.put("password", user.getPassword());
            userInfo.put("enabled", user.isEnabled());
            debugInfo.add(userInfo);
        }
        return ResponseEntity.ok(debugInfo);
    }

    @PostMapping("/debug/reset-users")
    public ResponseEntity<?> resetUsers() {
        try {
            // Delete all existing users
            userRepository.deleteAll();
            
            // Create admin user with plain text password
            User adminUser = new User();
            adminUser.setFirstName("Mohan");
            adminUser.setLastName("Sai");
            adminUser.setEmail("mohansai@example.com");
            adminUser.setPassword("mohansai@123");
            adminUser.setRole("ADMIN");
            adminUser.setEnabled(true);
            userRepository.save(adminUser);
            
            // Create sample user with plain text password
            User sampleUser = new User();
            sampleUser.setFirstName("John");
            sampleUser.setLastName("Doe");
            sampleUser.setEmail("john.doe@example.com");
            sampleUser.setPassword("password");
            sampleUser.setRole("USER");
            sampleUser.setEnabled(true);
            userRepository.save(sampleUser);
            
            return ResponseEntity.ok(Map.of("message", "Users reset successfully with plain text passwords"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error resetting users: " + e.getMessage()));
        }
    }

    // Admin management endpoints
    @PostMapping("/admin/create")
    public ResponseEntity<?> createAdmin(@RequestBody Map<String, String> adminData) {
        try {
            String firstName = adminData.get("firstName");
            String lastName = adminData.get("lastName");
            String email = adminData.get("email");
            String password = adminData.get("password");
            
            // Check if admin already exists
            if (userRepository.existsByEmail(email)) {
                return ResponseEntity.badRequest().body(Map.of("message", "Admin already exists"));
            }
            
            // Create new admin
            User newAdmin = new User();
            newAdmin.setFirstName(firstName);
            newAdmin.setLastName(lastName);
            newAdmin.setEmail(email);
            newAdmin.setPassword(password); // Plain text
            newAdmin.setRole("ADMIN");
            newAdmin.setEnabled(true);
            
            User savedAdmin = userRepository.save(newAdmin);
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedAdmin.getId());
            response.put("firstName", savedAdmin.getFirstName());
            response.put("lastName", savedAdmin.getLastName());
            response.put("email", savedAdmin.getEmail());
            response.put("role", savedAdmin.getRole());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error creating admin: " + e.getMessage()));
        }
    }

    // File upload endpoint
    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            // Create a simple file record (you might want to create a Resource entity)
            Map<String, Object> fileData = new HashMap<>();
            fileData.put("id", System.currentTimeMillis());
            fileData.put("fileName", file.getOriginalFilename());
            fileData.put("fileSize", file.getSize());
            fileData.put("contentType", file.getContentType());
            fileData.put("uploadDate", LocalDateTime.now().toString());
            fileData.put("uploadedBy", "admin"); // You can get this from authentication context
            
            return ResponseEntity.ok(Map.of("data", fileData));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error uploading file: " + e.getMessage()));
        }
    }

    // User management endpoint
    @DeleteMapping("/users/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Long userId) {
        try {
            if (!userRepository.existsById(userId)) {
                return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
            }
            
            userRepository.deleteById(userId);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting user: " + e.getMessage()));
        }
    }

    // Enhanced admin endpoints using existing tables
    @GetMapping("/admin/users")
    public ResponseEntity<?> getAllUsers() {
        try {
            List<User> users = userRepository.findAll();
            List<Map<String, Object>> userList = new ArrayList<>();
            
            for (User user : users) {
                Map<String, Object> userData = new HashMap<>();
                userData.put("id", user.getId());
                userData.put("firstName", user.getFirstName());
                userData.put("lastName", user.getLastName());
                userData.put("email", user.getEmail());
                userData.put("role", user.getRole());
                userData.put("enabled", user.isEnabled());
                userList.add(userData);
            }
            
            return ResponseEntity.ok(userList);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching users: " + e.getMessage()));
        }
    }

    @GetMapping("/admin/registrations")
    public ResponseEntity<?> getAllRegistrations() {
        try {
            return ResponseEntity.ok(registrationRepository.findAll());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching registrations: " + e.getMessage()));
        }
    }

    @GetMapping("/admin/resources")
    public ResponseEntity<?> getAllResources() {
        try {
            // Mock resources data since we don't have Resource entity yet
            List<Map<String, Object>> resources = new ArrayList<>();
            
            // Add some sample resource data
            Map<String, Object> res1 = new HashMap<>();
            res1.put("id", 1L);
            res1.put("fileName", "sample.pdf");
            res1.put("type", "PDF");
            res1.put("uploadDate", LocalDateTime.now().minusDays(2).toString());
            resources.add(res1);
            
            return ResponseEntity.ok(resources);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching resources: " + e.getMessage()));
        }
    }

    @PostMapping(value = "/webinars", consumes = {"multipart/form-data"})
    public ResponseEntity<?> createWebinar(@RequestParam(value = "image", required = false) MultipartFile file,
                                           @RequestParam("webinarData") String webinarDataJson) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> webinarData = mapper.readValue(webinarDataJson, new TypeReference<Map<String, Object>>(){});

            Webinar webinar = new Webinar();
            webinar.setTitle((String) webinarData.get("title"));
            webinar.setDescription((String) webinarData.get("description"));
            webinar.setInstructorName((String) webinarData.get("instructorName"));
            
            String startTimeStr = (String) webinarData.get("startTime");
            String endTimeStr = (String) webinarData.get("endTime");
            if (startTimeStr != null && !startTimeStr.isEmpty()) {
                webinar.setStartTime(LocalDateTime.parse(startTimeStr));
            }
            if (endTimeStr != null && !endTimeStr.isEmpty()) {
                webinar.setEndTime(LocalDateTime.parse(endTimeStr));
            }
            
            Object maxPart = webinarData.get("maxParticipants");
            if (maxPart != null) {
                webinar.setMaxParticipants(maxPart instanceof Integer ? (Integer) maxPart : Integer.parseInt(maxPart.toString()));
            }
            
            Object price = webinarData.get("price");
            if (price != null) {
                webinar.setPrice(new BigDecimal(price.toString()));
            }
            
            Boolean isPaid = (Boolean) webinarData.get("isPaid");
            webinar.setPaid(isPaid != null ? isPaid : false);
            
            webinar.setStatus((String) webinarData.get("status"));
            webinar.setCurrentParticipants(0);
            webinar.setCreatedAt(LocalDateTime.now());
            
            // Handle image upload
            if (file != null && !file.isEmpty()) {
                String uploadDir = "uploads/";
                Path uploadPath = Paths.get(uploadDir);
                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }
                
                String originalFilename = file.getOriginalFilename();
                String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
                String fileName = UUID.randomUUID().toString() + extension;
                
                Path filePath = uploadPath.resolve(fileName);
                Files.copy(file.getInputStream(), filePath);
                
                webinar.setThumbnailUrl("/uploads/" + fileName);
            }
            
            Webinar savedWebinar = webinarRepository.save(webinar);
            return ResponseEntity.ok(savedWebinar);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("message", "Error creating webinar: " + e.getMessage()));
        }
    }

    @GetMapping("/webinars")
    public ResponseEntity<?> getWebinars() {
        try {
            List<Webinar> webinars = webinarRepository.findAll();
            Map<String, Object> response = new HashMap<>();
            response.put("content", webinars);
            response.put("totalElements", webinars.size());
            response.put("totalPages", 1);
            response.put("size", webinars.size() > 0 ? webinars.size() : 10);
            response.put("number", 0);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error fetching webinars"));
        }
    }

    private Map<String, Object> createWebinarMap(Long id, String title, String description, String instructorName, LocalDateTime startTime, LocalDateTime endTime, String status, Integer maxParticipants, Integer currentParticipants, Boolean isPaid, BigDecimal price) {
        Map<String, Object> webinar = new HashMap<>();
        webinar.put("id", id);
        webinar.put("title", title);
        webinar.put("description", description);
        webinar.put("instructorName", instructorName);
        webinar.put("startTime", startTime);
        webinar.put("endTime", endTime);
        webinar.put("status", status);
        webinar.put("maxParticipants", maxParticipants);
        webinar.put("currentParticipants", currentParticipants);
        webinar.put("isPaid", isPaid);
        webinar.put("price", price);
        return webinar;
    }

    @GetMapping("/webinars/upcoming")
    public ResponseEntity<?> getUpcomingWebinars() {
        List<Webinar> upcoming = webinarRepository.findByStatus("UPCOMING");
        return ResponseEntity.ok(upcoming);
    }

    @GetMapping("/webinars/past")
    public ResponseEntity<?> getPastWebinars() {
        List<Webinar> past = webinarRepository.findByStatus("COMPLETED");
        return ResponseEntity.ok(past);
    }

    @GetMapping("/webinars/live")
    public ResponseEntity<?> getLiveWebinars() {
        List<Webinar> live = webinarRepository.findByStatus("LIVE");
        return ResponseEntity.ok(live);
    }

    @GetMapping("/webinars/{id}")
    public ResponseEntity<?> getWebinarById(@PathVariable Long id) {
        Optional<Webinar> webinarOpt = webinarRepository.findById(id);
        if (webinarOpt.isPresent()) {
            return ResponseEntity.ok(webinarOpt.get());
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/webinars/search")
    public ResponseEntity<?> searchWebinars(@RequestParam String keyword) {
        List<Webinar> results = webinarRepository.findByTitleContainingIgnoreCase(keyword);
        return ResponseEntity.ok(results);
    }

    @PostMapping("/webinars/{id}/register")
    public ResponseEntity<?> registerForWebinar(@PathVariable Long id, @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }

        String token = authHeader.substring(7);
        Long userId = null;
        try {
            String idStr = "";
            if (token.startsWith("admin-jwt-token-")) {
                idStr = token.substring("admin-jwt-token-".length());
            } else if (token.startsWith("jwt-token-")) {
                idStr = token.substring("jwt-token-".length());
            }
            if (!idStr.isEmpty()) {
                userId = Long.parseLong(idStr);
            }
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid token"));
        }

        if (userId == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }

        Optional<User> userOpt = userRepository.findById(userId);
        Optional<Webinar> webinarOpt = webinarRepository.findById(id);

        if (userOpt.isPresent() && webinarOpt.isPresent()) {
            User user = userOpt.get();
            Webinar webinar = webinarOpt.get();

            // Check if already registered
            if (registrationRepository.findByUserAndWebinar(user, webinar).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Already registered for this webinar"));
            }

            Registration registration = new Registration(user, webinar);
            registrationRepository.save(registration);

            // Update participant count
            webinar.setCurrentParticipants((int) registrationRepository.countByWebinar(webinar));
            webinarRepository.save(webinar);

            return ResponseEntity.ok(Map.of("message", "Successfully registered"));
        }

        return ResponseEntity.badRequest().body(Map.of("message", "User or Webinar not found"));
    }

    @DeleteMapping("/webinars/{id}")
    public ResponseEntity<?> deleteWebinar(@PathVariable Long id) {
        try {
            Optional<Webinar> webinarOpt = webinarRepository.findById(id);
            if (webinarOpt.isPresent()) {
                // Delete associated registrations first due to foreign key constraints
                List<Registration> regs = registrationRepository.findByWebinar(webinarOpt.get());
                if (regs != null && !regs.isEmpty()) {
                    registrationRepository.deleteAll(regs);
                }
                
                webinarRepository.deleteById(id);
                return ResponseEntity.ok(Map.of("message", "Webinar deleted successfully"));
            }
            return ResponseEntity.status(404).body(Map.of("message", "Webinar not found"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting webinar: " + e.getMessage()));
        }
    }

    @PutMapping("/admin/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(@PathVariable Long userId, @RequestBody Map<String, String> roleData) {
        // Mock role update - always succeeds for demo
        return ResponseEntity.ok(Map.of("message", "User role updated successfully"));
    }

    @GetMapping("/auth/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            try {
                // Token format is either "jwt-token-{id}" or "admin-jwt-token-{id}"
                String idStr = "";
                if (token.startsWith("admin-jwt-token-")) {
                    idStr = token.substring("admin-jwt-token-".length());
                } else if (token.startsWith("jwt-token-")) {
                    idStr = token.substring("jwt-token-".length());
                }
                
                if (!idStr.isEmpty()) {
                    Long userId = Long.parseLong(idStr);
                    Optional<User> userOpt = userRepository.findById(userId);
                    if (userOpt.isPresent()) {
                        User user = userOpt.get();
                        return ResponseEntity.ok(Map.of(
                            "id", user.getId(),
                            "firstName", user.getFirstName(),
                            "lastName", user.getLastName(),
                            "email", user.getEmail(),
                            "role", user.getRole(),
                            "enabled", user.isEnabled()
                        ));
                    }
                }
            } catch (Exception e) {
                // Parse error, fallback to unauthorized
            }
        }
        return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
    }
}
