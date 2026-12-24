
package com.hospital.managment.config;

import com.hospital.managment.entity.User;
import com.hospital.managment.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,

            @Value("${medcare.admin.username:}") String adminUsername,
            @Value("${medcare.admin.password:}") String adminPassword) {

        return args -> {

            if (adminUsername == null ||
                    adminUsername.isBlank() ||
                    adminPassword == null ||
                    adminPassword.isBlank()) {

                System.out.println(
                        "Admin bootstrap skipped. Configure admin environment variables."
                );

                return;
            }

            if (userRepository.findByUsernameAndRole(
                    adminUsername, "Admin").isEmpty()) {

                User admin = new User(
                        adminUsername,
                        passwordEncoder.encode(adminPassword),
                        "Admin"
                );

                userRepository.save(admin);

                System.out.println(
                        "MEDCARE admin account created successfully."
                );
            }
        };
    }
}
