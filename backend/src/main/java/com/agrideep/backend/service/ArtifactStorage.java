package com.agrideep.backend.service;

import org.springframework.core.io.Resource;

public interface ArtifactStorage {
	Resource load(String key);
	boolean exists(String key);
}
