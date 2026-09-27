package com.aryaman.resume_analyzer;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.io.File;
import java.nio.file.Files;

@SpringBootApplication
public class ResumeAnalyzerApplication {

	public static void main(String[] args) {
		loadEnv();
		SpringApplication.run(ResumeAnalyzerApplication.class, args);
	}

	private static void loadEnv() {
		try {
			File file = new File(".env");
			if (file.exists()) {
				Files.lines(file.toPath())
					.map(String::trim)
					.filter(line -> !line.isEmpty() && !line.startsWith("#"))
					.forEach(line -> {
						int index = line.indexOf('=');
						if (index != -1) {
							String key = line.substring(0, index).trim();
							String value = line.substring(index + 1).trim();
							if (value.startsWith("\"") && value.endsWith("\"")) {
								value = value.substring(1, value.length() - 1);
							} else if (value.startsWith("'") && value.endsWith("'")) {
								value = value.substring(1, value.length() - 1);
							}
							if (System.getProperty(key) == null && System.getenv(key) == null) {
								System.setProperty(key, value);
							}
						}
					});
			}
		} catch (Exception e) {
			System.err.println("Failed to load .env: " + e.getMessage());
		}
	}
}
