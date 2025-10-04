'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

export default function CapModel3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showFallback, setShowFallback] = useState(false)

  useEffect(() => {
    let engine: any = null
    let scene: any = null

    const initBabylon = async () => {
      try {
        console.log("Initializing Babylon.js...")
        
        // Dynamic import to avoid SSR issues
        const BABYLON = await import('@babylonjs/core')
        await import('@babylonjs/loaders/glTF')
        
        console.log("Babylon.js modules loaded")

        if (!canvasRef.current) {
          console.log("Canvas ref not available")
          return
        }

        console.log("Creating Babylon.js engine...")
        
        // Create engine
        engine = new BABYLON.Engine(canvasRef.current, true, {
          antialias: true,
          alpha: true,
          powerPreference: "high-performance"
        })

        console.log("Engine created, creating scene...")

        // Create scene
        scene = new BABYLON.Scene(engine)
        scene.clearColor = new BABYLON.Color4(0.9, 0.9, 0.9, 1) // Light gray background for testing

        // Create camera - positioned for aggressive center view
        const camera = new BABYLON.ArcRotateCamera(
          "camera", 
          0, 
          Math.PI / 6, // Lower angle for more dramatic view
          6, // Closer to the model
          BABYLON.Vector3.Zero(), 
          scene
        )
        camera.attachControl(canvasRef.current, true)
        camera.lowerRadiusLimit = 3 // Allow much closer zoom
        camera.upperRadiusLimit = 12 // Reduced max distance

        console.log("Camera created, adding lights...")

        // Add lighting for dramatic effect like the reference image
        const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene)
        light.intensity = 1.2 // Brighter ambient lighting
        
        // Add strong directional light from above-front for definition
        const dirLight = new BABYLON.DirectionalLight("dirLight", new BABYLON.Vector3(0, -1, -0.5), scene)
        dirLight.intensity = 0.8

        // Add a test box to verify the scene is working
        const box = BABYLON.MeshBuilder.CreateBox("testBox", {size: 2}, scene)
        box.position.y = 1

        console.log("Test box created, starting render loop...")

        // Start render loop
        engine.runRenderLoop(() => {
          if (scene && scene.isReady()) {
            scene.render()
          }
        })

        console.log("Loading GLB model from /models/product.glb...")
        
        // Load model with timeout
        const loadPromise = BABYLON.SceneLoader.ImportMeshAsync("", "/models/", "product.glb", scene)
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error("Model loading timeout")), 10000)
        )
        
        const result = await Promise.race([loadPromise, timeoutPromise]) as any
        
        if (result.meshes && result.meshes.length > 0) {
          console.log("Model loaded successfully, meshes:", result.meshes.length)
          
          // Remove test box
          box.dispose()
          
          // Get all meshes (excluding root)
          const allMeshes = result.meshes.filter((mesh: any) => mesh.name !== "__root__")
          
          if (allMeshes.length > 0) {
            // Calculate bounding box for all meshes
            let min = allMeshes[0].getBoundingInfo().boundingBox.minimumWorld.clone()
            let max = allMeshes[0].getBoundingInfo().boundingBox.maximumWorld.clone()
            
            allMeshes.forEach((mesh: any) => {
              const boundingInfo = mesh.getBoundingInfo()
              min = BABYLON.Vector3.Minimize(min, boundingInfo.boundingBox.minimumWorld)
              max = BABYLON.Vector3.Maximize(max, boundingInfo.boundingBox.maximumWorld)
            })
            
            const center = min.add(max).scale(0.5)
            const size = max.subtract(min)
            const maxSize = Math.max(size.x, size.y, size.z)
            
            console.log("Model center:", center, "size:", size, "maxSize:", maxSize)
            
            // Center and scale the model aggressively large
            allMeshes.forEach((mesh: any) => {
              mesh.position.subtractInPlace(center)
              const scale = 8 / maxSize // Much larger scale (doubled from 4)
              mesh.scaling.scaleInPlace(scale)
            })
            
            // Position camera for aggressive center view
            camera.setTarget(BABYLON.Vector3.Zero())
            camera.alpha = 0 // Front-facing view
            camera.beta = Math.PI / 6 // Low angle like the reference image
            camera.radius = 5 // Close to the model for dramatic effect
            
            // Change background back to transparent
            scene.clearColor = new BABYLON.Color4(0, 0, 0, 0)
          }
          
          setLoading(false)
          console.log("Model setup complete")
        } else {
          throw new Error("No meshes found in the model")
        }

        // Handle resize
        const handleResize = () => {
          if (engine) {
            engine.resize()
          }
        }
        window.addEventListener('resize', handleResize)

        return () => {
          window.removeEventListener('resize', handleResize)
          if (engine) {
            engine.stopRenderLoop()
          }
          if (scene) {
            scene.dispose()
          }
          if (engine) {
            engine.dispose()
          }
        }

      } catch (error) {
        console.error("Error initializing Babylon.js or loading model:", error)
        setError(error instanceof Error ? error.message : "Failed to load 3D model")
        setLoading(false)
        setShowFallback(true)
      }
    }

    initBabylon()

    return () => {
      if (engine) {
        engine.stopRenderLoop()
      }
      if (scene) {
        scene.dispose()
      }
      if (engine) {
        engine.dispose()
      }
    }
  }, [])

  if (showFallback) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-lg">
        <div className="relative w-full h-full max-w-md">
          <Image 
            src="/images/student-cap.png" 
            alt="Swedish student cap" 
            fill 
            className="object-contain p-8" 
            priority 
          />
          <div className="absolute bottom-4 left-4 right-4 text-center">
            <p className="text-xs text-neutral-500 bg-white/80 backdrop-blur px-2 py-1 rounded">
              3D model loading failed - showing fallback image
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-neutral-100 rounded-lg z-10">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-neutral-300 border-t-neutral-600 rounded-full mx-auto mb-4"></div>
            <p className="text-sm text-neutral-600">Loading 3D model...</p>
            <p className="text-xs text-neutral-400 mt-1">This may take a moment</p>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute top-4 left-4 right-4 bg-red-100 border border-red-300 text-red-700 px-3 py-2 rounded text-xs">
          Error: {error}
        </div>
      )}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          outline: 'none',
          cursor: 'grab',
          borderRadius: '8px'
        }}
        onMouseDown={(e) => e.currentTarget.style.cursor = 'grabbing'}
        onMouseUp={(e) => e.currentTarget.style.cursor = 'grab'}
      />
    </div>
  )
}