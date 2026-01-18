import { useState, useEffect, useRef } from 'react';
import URDFLoader from 'urdf-loader';
import type { URDFRobot } from 'urdf-loader';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

interface UseURDFLoaderResult {
  robot: URDFRobot | null;
  loading: boolean;
  error: string | null;
}

export function useURDFLoader(urdfPath: string): UseURDFLoaderResult {
  const [robot, setRobot] = useState<URDFRobot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loaderRef = useRef<URDFLoader | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const loader = new URDFLoader();
    loaderRef.current = loader;

    // Configure the loader manager
    const manager = new THREE.LoadingManager();

    manager.onError = (url) => {
      console.error('Error loading:', url);
    };

    loader.manager = manager;

    // Set up STL loader for mesh files
    loader.loadMeshCb = (path, _manager, onComplete) => {
      const stlLoader = new STLLoader(_manager);

      stlLoader.load(
        path,
        (geometry) => {
          const material = new THREE.MeshStandardMaterial({
            color: 0x888888,
            metalness: 0.3,
            roughness: 0.7,
          });
          const mesh = new THREE.Mesh(geometry, material);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          onComplete(mesh);
        },
        undefined,
        (err) => {
          console.error('Error loading STL:', path, err);
          // Return empty mesh on error
          onComplete(new THREE.Mesh());
        }
      );
    };

    // Load the URDF
    loader.load(
      urdfPath,
      (loadedRobot) => {
        // Apply materials and shadows to all meshes
        loadedRobot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            // Apply a standard material if not already set
            if (!child.material || (child.material as THREE.Material).type === 'MeshBasicMaterial') {
              child.material = new THREE.MeshStandardMaterial({
                color: 0x888888,
                metalness: 0.3,
                roughness: 0.7,
              });
            }
          }
        });

        setRobot(loadedRobot);
        setLoading(false);
      },
      (err) => {
        console.error('Error loading URDF:', err);
        setError(`Failed to load URDF: ${err}`);
        setLoading(false);
      }
    );

    return () => {
      // Cleanup
      if (robot) {
        robot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry?.dispose();
            if (Array.isArray(child.material)) {
              child.material.forEach((m) => m.dispose());
            } else if (child.material) {
              child.material.dispose();
            }
          }
        });
      }
    };
  }, [urdfPath]);

  return { robot, loading, error };
}
