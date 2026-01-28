import type { URDFRobot } from 'urdf-loader'
import type { Ref } from 'vue'

import URDFLoader from 'urdf-loader'

import { ref, watch } from 'vue'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'

import * as THREE from 'three'

interface UseURDFLoaderResult {
  robot: Ref<URDFRobot | null>
  loading: Ref<boolean>
  error: Ref<string | null>
}

export function useURDFLoader(urdfPath: string | Ref<string>): UseURDFLoaderResult {
  const robot = ref<URDFRobot | null>(null)
  const loading = ref(true)
  const error = ref<string | null>(null)

  const pathRef = ref(urdfPath)

  watch(pathRef, (newPath) => {
    let cancelled = false
    loading.value = true
    error.value = null
    robot.value = null

    // Get the base path from the URDF path
    const basePath = newPath.substring(0, newPath.lastIndexOf('/') + 1)
    console.log('URDF base path:', basePath)

    // Track pending mesh loads
    let pendingMeshes = 0
    let robotRef: URDFRobot | null = null

    const checkComplete = () => {
      if (pendingMeshes === 0 && robotRef && !cancelled) {
        console.log('All meshes loaded, setting robot')
        robot.value = robotRef
        loading.value = false
      }
    }

    const loader = new URDFLoader()

    // Configure the loader manager
    const manager = new THREE.LoadingManager()

    manager.onError = (url) => {
      console.error('LoadingManager error:', url)
    }

    loader.manager = manager

    // Set up STL loader for mesh files
    loader.loadMeshCb = (path, _manager, onComplete) => {
      // The path coming in might be like "assets/xxx.stl"
      // We need to resolve it relative to the URDF location
      let fullPath = path

      // If path doesn't start with http or /, make it relative to base path
      if (!path.startsWith('http') && !path.startsWith('/')) {
        fullPath = basePath + path
      }

      console.log('Loading mesh:', path, '-> Full path:', fullPath)
      pendingMeshes++

      const stlLoader = new STLLoader(_manager)

      stlLoader.load(
        fullPath,
        (geometry) => {
          if (cancelled) {
            pendingMeshes--
            return
          }

          console.log('Mesh loaded successfully:', fullPath)

          // Compute normals if not present
          geometry.computeVertexNormals()

          const material = new THREE.MeshStandardMaterial({
            color: 0x888888,
            metalness: 0.3,
            roughness: 0.7,
            side: THREE.DoubleSide,
          })

          const mesh = new THREE.Mesh(geometry, material)
          mesh.castShadow = true
          mesh.receiveShadow = true
          onComplete(mesh as unknown as THREE.Object3D)

          pendingMeshes--
          checkComplete()
        },
        (progress) => {
          if (progress.total > 0) {
            console.log('Loading progress:', fullPath, `${Math.round(progress.loaded / progress.total * 100)}%`)
          }
        },
        (err) => {
          console.error('Error loading STL:', fullPath, err)
          // Return empty group on error to prevent blocking
          onComplete(new THREE.Group() as unknown as THREE.Object3D)
          pendingMeshes--
          checkComplete()
        },
      )
    }

    // Load the URDF
    console.log('Loading URDF from:', newPath)

    fetch(newPath)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch URDF: ${response.status} ${response.statusText}`)
        }
        return response.text()
      })
      .then((urdfText) => {
        if (cancelled)
          return

        console.log('URDF text loaded, parsing...')

        // Parse the URDF from text - this will trigger mesh loading callbacks
        const loadedRobot = loader.parse(urdfText)

        console.log('URDF parsed, joints:', Object.keys(loadedRobot.joints))
        console.log('URDF links:', Object.keys(loadedRobot.links))
        console.log('Pending meshes:', pendingMeshes)

        // Apply materials and shadows to all meshes
        loadedRobot.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        robotRef = loadedRobot

        // Check if there were no meshes to load
        if (pendingMeshes === 0) {
          console.log('No meshes to load or all already loaded')
          robot.value = loadedRobot
          loading.value = false
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Error loading URDF:', err)
          error.value = `Failed to load URDF: ${err.message}`
          loading.value = false
        }
      })

    return () => {
      cancelled = true
    }
  }, { immediate: true })

  return { robot, loading, error }
}
