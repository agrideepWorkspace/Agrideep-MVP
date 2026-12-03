package com.agrideep.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

@Component
public class LocalFileSystemArtifactStorage implements ArtifactStorage {
	private final Path baseDirectory;

	public LocalFileSystemArtifactStorage(
			@Value("${agrideep.analysis.output-directory:data/output}") Path baseDirectory) {
		this.baseDirectory = baseDirectory.toAbsolutePath().normalize();
	}

	@Override
	public Resource load(String key) {
		Path path = resolve(key);
		if (path == null) {
			throw new IllegalArgumentException("Artifact key escapes the output directory.");
		}
		return new FileSystemResource(path);
	}

	@Override
	public boolean exists(String key) {
		Path path = resolve(key);
		return path != null && Files.isRegularFile(path);
	}

	private Path resolve(String key) {
		if (key == null || key.isBlank()) {
			return null;
		}
		try {
			Path resolved = baseDirectory.resolve(key).normalize();
			if (!resolved.startsWith(baseDirectory)) {
				return null;
			}
			resolved.toRealPath();
			return resolved;
		} catch (IOException exception) {
			return null;
		}
	}
}
