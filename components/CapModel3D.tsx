'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF, Environment, ContactShadows, Bounds } from '@react-three/drei'
import { Suspense, useMemo, useRef, useLayoutEffect, useState, useCallback } from 'react'
import * as THREE from 'three'

type FitVector = {
  radius: number
  height: number
}

function CapModel({ url, onReady }: { url: string; onReady: (data: FitVector) => void }) {
  const { scene } = useGLTF(url)
  const modelRef = useRef<THREE.Group>(null)

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true
      }
    })
    return clone
  }, [scene])

  useLayoutEffect(() => {
    const group = modelRef.current
    if (!group) return

    const box = new THREE.Box3().setFromObject(group)
    const size = box.getSize(new THREE.Vector3())
    const maxDimension = Math.max(size.x, size.y, size.z) || 1
    const targetSize = 2.4
    const scale = targetSize / maxDimension
    group.scale.setScalar(scale)

    box.setFromObject(group)
    const center = box.getCenter(new THREE.Vector3())
    const minY = box.min.y

    group.position.set(-center.x, -minY, -center.z)

    const fittedBox = new THREE.Box3().setFromObject(group)
    const sphere = fittedBox.getBoundingSphere(new THREE.Sphere())
    const height = fittedBox.getSize(new THREE.Vector3()).y

    onReady({
      radius: sphere.radius || 1,
      height,
    })
  }, [onReady, clonedScene])

  return (
    <group ref={modelRef}>
      <primitive object={clonedScene} dispose={null} />
    </group>
  )
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[4, 6, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.1}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[-3, 2, 4]} intensity={0.7} />
    </>
  )
}

function LoadingFallback() {
  return (
    <mesh scale={0.6}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#d4d4d4" />
    </mesh>
  )
}

export default function CapModel3D() {
  const [fitData, setFitData] = useState<FitVector>({ radius: 2, height: 1 })
  const handleModelReady = useCallback((data: FitVector) => {
    setFitData((prev) => {
      const radiusDelta = Math.abs(prev.radius - data.radius)
      const heightDelta = Math.abs(prev.height - data.height)
      if (radiusDelta < 0.0001 && heightDelta < 0.0001) {
        return prev
      }
      return data
    })
  }, [])

  return (
    <div className="relative h-full w-full min-h-[360px]">
      <Canvas
        camera={{ position: [5, 3, 5], fov: 45, near: 0.01, far: 100 }}
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={<LoadingFallback />}>
          <Environment preset="studio" />
          <Lighting />
          <ContactShadows
            position={[0, -0.02, 0]}
            opacity={0.3}
            scale={Math.max(6, fitData.radius * 4)}
            blur={Math.max(1.8, fitData.radius)}
            far={Math.max(6, fitData.radius * 4)}
            resolution={1024}
            frames={1}
          />
          <Bounds fit clip observe margin={1.1}>
            <CapModel
              url="/models/product.glb"
              onReady={handleModelReady}
            />
          </Bounds>
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableZoom
          enablePan={false}
          minDistance={fitData.radius * 0.8}
          maxDistance={fitData.radius * 6}
          target={[0, fitData.height / 2, 0]}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/product.glb')