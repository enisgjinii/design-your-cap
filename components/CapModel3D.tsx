'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF, Environment, ContactShadows, Bounds, useTexture } from '@react-three/drei'
import { Suspense, useMemo, useRef, useLayoutEffect, useState, useCallback, useEffect } from 'react'
import * as THREE from 'three'

type FitVector = {
  radius: number
  height: number
}

const KOKARD_TEXTURE_PATHS = {
  fabric_gold: '/images/cloth_cockade_cloth_cockade_yellow.avif',
  metal_silver: '/images/metal_cockade_metal_cockade_silver.avif',
  metal_gold: '/images/metal_cockade_metal_cockade_gold.avif',
  crystal_silver: '/images/crystal_cockade_crystal_cockade_silver.avif',
  crystal_gold: '/images/crystal_cockade_crystal_cockade_gold.avif',
} as const

type KokardVariant = keyof typeof KOKARD_TEXTURE_PATHS

// Variant-specific mesh name patterns. Only these differ between models.
// All other meshes are always left visible (shared parts of the cap).
// Replace the placeholder pattern names with actual substrings of mesh names in product.glb.
// We detected actual mesh names via debug log. We'll toggle only city-specific crown / lining / embroidery meshes.
// (If you want embroidery to stay constant, remove the *_embroidery_crown entries.)
const VARIANT_PARTS: Record<string, string[]> = {
  uppsala: ['uppsala_crown', 'uppsala_lining', 'uppsala_embroidery_crown', 'uppsala_crown_seam_stitch', 'uppsala_lining_seam_stitch'],
  lund: ['lund_crown', 'lund_lining', 'lund_embroidery_crown', 'lund_crown_seam_stitch', 'lund_lining_seam_stitch'],
  goteborg: ['goteborg_crown', 'goteborg_lining', 'goteborg_embroidery_crown', 'goteborg_crown_seam_stitch', 'goteborg_lining_seam_stitch'],
}

// Optional list of patterns that should ALWAYS stay visible even if they incidentally
// appear inside VARIANT_PARTS of other variants (e.g. 'base', 'band', 'visor').
// Add real names once identified.
const ALWAYS_VISIBLE_PATTERNS: string[] = [
  // Shared components that should never hide
  'top_emblem',
  'band',
  'band_seam_stitch',
  'sweat_band',
  'sweat_band_bottom',
  'sweat_band_seam_stitch',
  'sweat_band_stamp',
  'sweat_band_perforated',
  'bow',
  'brim',
  'brim_back',
  'brim_edge_curve',
  'brim_seam_back_stitch',
  'brim_seam_front_stitch',
  'embroidery_band',
  'embroidery_firstname',
  'embroidery_lastname',
]

interface CapModelProps {
  url: string
  onReady: (data: FitVector) => void
  modelId: string
  upperPiping?: string
  lowerPiping?: string
  kokard?: KokardVariant
}

const PIPING_MATERIALS: Record<string, { color: string; metallic?: boolean }> = {
  none: { color: '#000000' }, // will be hidden actually
  silver_metallic: { color: '#c0c0c0', metallic: true },
  gold_metallic: { color: '#d4af37', metallic: true },
  gul: { color: '#e1c300' },
  rod: { color: '#a80000' },
  rosa: { color: '#d67aa8' },
  lila: { color: '#5d3d8c' },
  bla: { color: '#0d4d94' },
  gron: { color: '#0d6f4f' },
  svart: { color: '#111111' },
}

function CapModel({ url, onReady, modelId, upperPiping = 'none', lowerPiping = 'none', kokard = 'fabric_gold' }: CapModelProps) {
  const { scene } = useGLTF(url)
  const kokardTextures = useTexture(KOKARD_TEXTURE_PATHS) as Record<KokardVariant, THREE.Texture>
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

  useEffect(() => {
    Object.values(kokardTextures).forEach((texture) => {
      if (!texture) return
      texture.colorSpace = THREE.SRGBColorSpace
      texture.flipY = false
      texture.anisotropy = Math.max(texture.anisotropy, 4)
      texture.needsUpdate = true
    })
  }, [kokardTextures])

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

  // Precompute union of all variant-specific mesh patterns (lowercased)
  const allVariantPatterns = useMemo(
    () => Array.from(new Set(Object.values(VARIANT_PARTS).flat().map((p) => p.toLowerCase()))),
    []
  )

  useEffect(() => {
    console.log(`[CapModel3D] Updating model visuals, upperPiping=${upperPiping}, lowerPiping=${lowerPiping}, modelId=${modelId}`)
    const group = modelRef.current
    if (!group) return
    // Preload kokard textures (public/images/*)
    const activePatterns = (VARIANT_PARTS[modelId] || []).map((p) => p.toLowerCase())
    const foundVariantMeshes: string[] = []
    const allMeshes: string[] = []
    const fadeDuration = 0.25 // seconds
    const now = performance.now()
    const activeCockadeType: 'cloth' | 'metal' | 'crystal' | null =
      kokard === 'fabric_gold' ? 'cloth' : kokard?.startsWith('metal_') ? 'metal' : kokard?.startsWith('crystal_') ? 'crystal' : null
    const isGoldCockade = kokard?.endsWith('_gold') ?? false
    const isSilverCockade = kokard?.endsWith('_silver') ?? false
    const isFabricCockade = kokard === 'fabric_gold'
    const replaceMaterial = (mesh: THREE.Mesh, createMaterial: () => THREE.Material) => {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m: any) => m?.dispose?.())
        mesh.material = mesh.material.map(() => createMaterial())
      } else {
        const existing = mesh.material as THREE.Material | undefined
        existing?.dispose?.()
        mesh.material = createMaterial()
      }
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((m: any) => {
        if (m) m.needsUpdate = true
      })
    }
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const nameLower = (mesh.name || '').toLowerCase()
        allMeshes.push(mesh.name || '(no-name)')

        // If mesh name matches any ALWAYS_VISIBLE pattern, keep it visible.
        if (ALWAYS_VISIBLE_PATTERNS.some((p) => nameLower.includes(p.toLowerCase()))) {
          mesh.visible = true
          return
        }

        // If mesh is one of the variant-specific parts (matches any variant pattern),
        // only show it when it belongs to the active variant.
        const isVariantSpecific = allVariantPatterns.some((p) => nameLower.includes(p))
        if (isVariantSpecific) {
          const showIt = activePatterns.some((p) => nameLower.includes(p))
          // initialize material opacity for fade
            ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m: any) => {
            if (!m) return
            if (showIt) {
              m.transparent = true
              m.opacity = 0
            }
          })
          mesh.visible = true // keep visible during fade
          if (showIt) foundVariantMeshes.push(mesh.name || '(no-name)')
          // animate
          const animate = () => {
            const elapsed = (performance.now() - now) / 1000
            const t = Math.min(1, elapsed / fadeDuration)
            ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m: any) => {
              if (!m) return
              if (showIt) {
                m.opacity = t
              } else {
                m.opacity = 1 - t
                if (t === 1) {
                  mesh.visible = false
                }
              }
            })
            if (t < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
        } else {
          // Shared mesh not variant-specific; always visible.
          mesh.visible = true
        }

        // Piping material adjustments: replace material to ensure change is visible when props update
        if (nameLower.includes('upper_piping') || nameLower.includes('lower_piping')) {
          const isUpper = nameLower.includes('upper_piping')
          const sel = isUpper ? upperPiping : lowerPiping
          // debug
          console.log(`[CapModel3D] Found piping mesh: ${nameLower}, applying selection='${sel}' (isUpper=${isUpper})`)

          if (sel === 'none') {
            // hide mesh when user selected none for that piping
            mesh.visible = false
          } else {
            const matDef = PIPING_MATERIALS[sel]
            if (matDef) {
              mesh.visible = true
              // create a fresh material to avoid sharing/aliasing problems
              const createMat = () =>
                new THREE.MeshStandardMaterial({
                  color: new THREE.Color(matDef.color),
                  metalness: matDef.metallic ? 0.8 : 0.12,
                  roughness: matDef.metallic ? 0.25 : 0.6,
                  side: THREE.DoubleSide,
                })

              if (Array.isArray(mesh.material)) {
                mesh.material = mesh.material.map(() => createMat())
              } else {
                mesh.material = createMat()
              }
              // Ensure the renderer updates materials
              ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m: any) => m && (m.needsUpdate = true))
              console.log(`[CapModel3D] Replaced material on ${nameLower}: color=${matDef.color}, metallic=${matDef.metallic}`)
            } else {
              console.log(`[CapModel3D] No material def for piping selection '${sel}'`)
            }
          }
        }
  // Lining / inside material adjustments: apply same appearance as selected piping.
        // Many models name inner lining parts with 'lining' or 'sweat_band'. We'll detect these
        // and apply the upper piping selection by default (fallback to lower). We also set the
        // material to be double-sided so thin shell parts render correctly from inside the cap.
        if (
          nameLower.includes('lining') ||
          nameLower.includes('sweat_band') ||
          nameLower.includes('lining_seam_stitch') ||
          nameLower.includes('_lining')
        ) {
          const sel = upperPiping !== 'none' ? upperPiping : lowerPiping
          if (sel === 'none') {
            ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m: any) => {
              if (!m) return
              m.color = new THREE.Color('#ffffff')
              m.metalness = 0
              m.roughness = 0.8
              m.side = THREE.DoubleSide
              m.needsUpdate = true
            })
          } else {
            const matDef = PIPING_MATERIALS[sel]
            if (matDef) {
              const createLiningMaterial = () =>
                new THREE.MeshStandardMaterial({
                  color: new THREE.Color(matDef.color),
                  metalness: matDef.metallic ? 0.65 : 0.1,
                  roughness: matDef.metallic ? 0.3 : 0.7,
                  side: THREE.DoubleSide,
                })

              if (Array.isArray(mesh.material)) {
                mesh.material = mesh.material.map(() => createLiningMaterial())
              } else {
                mesh.material = createLiningMaterial()
              }

              mesh.visible = true
              ;(Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m: any) => m && (m.needsUpdate = true))
              console.log(`[CapModel3D] Applied lining material (${sel}) to ${nameLower}`)
            }
          }
        }

        // Kokard (cockade) logic: toggle mesh visibility/materials for cloth/metal/crystal variants
        if (nameLower.includes('cloth_cockade') || nameLower.includes('metal_cockade') || nameLower.includes('crystal_cockade')) {
          const isCloth = nameLower.includes('cloth_cockade')
          const isMetal = nameLower.includes('metal_cockade')
          const isCrystal = nameLower.includes('crystal_cockade')

          let activeVariant: KokardVariant | null = null
          if (isCloth) {
            activeVariant = kokard === 'fabric_gold' ? 'fabric_gold' : null
          } else if (isMetal) {
            activeVariant = kokard === 'metal_gold' ? 'metal_gold' : kokard === 'metal_silver' ? 'metal_silver' : null
          } else if (isCrystal) {
            activeVariant = kokard === 'crystal_gold' ? 'crystal_gold' : kokard === 'crystal_silver' ? 'crystal_silver' : null
          }

          mesh.visible = Boolean(activeVariant)

          if (activeVariant) {
            const texture = kokardTextures[activeVariant]
            if (texture) {
              texture.needsUpdate = true
              texture.flipY = false
              texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping
            }

            if (activeVariant === 'fabric_gold') {
              replaceMaterial(mesh, () => {
                const material = new THREE.MeshStandardMaterial({
                  color: texture ? new THREE.Color('#ffffff') : new THREE.Color('#d4a042'),
                  roughness: 0.55,
                  metalness: 0.08,
                  side: THREE.DoubleSide,
                })
                if (texture) {
                  material.map = texture
                }
                return material
              })
            } else if (activeVariant === 'metal_gold' || activeVariant === 'metal_silver') {
              const isGold = activeVariant === 'metal_gold'
              replaceMaterial(mesh, () => {
                const material = new THREE.MeshStandardMaterial({
                  color: texture ? new THREE.Color('#ffffff') : new THREE.Color(isGold ? '#d4af37' : '#c0c0c0'),
                  metalness: 0.94,
                  roughness: 0.24,
                  side: THREE.DoubleSide,
                })
                if (texture) {
                  material.map = texture
                  material.metalness = 0.88
                  material.roughness = 0.28
                }
                return material
              })
            } else if (activeVariant === 'crystal_gold' || activeVariant === 'crystal_silver') {
              const isGold = activeVariant === 'crystal_gold'
              replaceMaterial(mesh, () => {
                const material = new THREE.MeshPhysicalMaterial({
                  color: texture ? new THREE.Color('#ffffff') : new THREE.Color(isGold ? '#f5d68c' : '#e7eef6'),
                  metalness: 0.05,
                  roughness: 0.12,
                  transmission: 0.65,
                  thickness: 0.5,
                  clearcoat: 0.85,
                  transparent: true,
                  opacity: 0.97,
                  side: THREE.DoubleSide,
                  envMapIntensity: 1.1,
                  ior: 1.45,
                })
                if (texture) {
                  material.map = texture
                }
                return material
              })
            }

            console.log(`[CapModel3D] Kokard variant '${kokard}' -> showing mesh '${mesh.name}'`)
          }
        }

        if (nameLower.includes('stone_holder')) {
          const visible = Boolean(activeCockadeType)
          mesh.visible = visible
          if (visible) {
            const baseColor = isGoldCockade
              ? '#d6b35a'
              : isSilverCockade
                ? '#c5c9d4'
                : activeCockadeType === 'metal'
                  ? '#b0b2b8'
                  : '#b9a37a'
            replaceMaterial(mesh, () =>
              new THREE.MeshStandardMaterial({
                color: new THREE.Color(baseColor),
                metalness: 0.92,
                roughness: 0.18,
                side: THREE.DoubleSide,
                envMapIntensity: 1.25,
              })
            )
          }
        }

        if (nameLower.includes('stone_foil')) {
          const visible = Boolean(activeCockadeType)
          mesh.visible = visible
          if (visible) {
            const foilColor = isGoldCockade ? '#f0d27f' : '#d7dbe4'
            replaceMaterial(mesh, () =>
              new THREE.MeshStandardMaterial({
                color: new THREE.Color(foilColor),
                metalness: 0.97,
                roughness: 0.12,
                side: THREE.DoubleSide,
                envMapIntensity: 1.45,
              })
            )
          }
        }

        if (nameLower.includes('stone') && !nameLower.includes('stone_holder') && !nameLower.includes('stone_foil')) {
          const visible = Boolean(activeCockadeType)
          mesh.visible = visible
          if (visible) {
            const stoneColor = isFabricCockade
              ? '#f1e5c9'
              : isGoldCockade
                ? '#f8d98d'
                : '#e8f1ff'
            replaceMaterial(mesh, () =>
              new THREE.MeshPhysicalMaterial({
                color: new THREE.Color(stoneColor),
                metalness: 0.05,
                roughness: 0.08,
                transmission: 0.82,
                thickness: 0.6,
                ior: 1.48,
                clearcoat: 0.6,
                clearcoatRoughness: 0.05,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.98,
                envMapIntensity: 1.2,
              })
            )
          }
        }

        if (nameLower.includes('pupil')) {
          const visible = Boolean(activeCockadeType)
          mesh.visible = visible
          if (visible) {
            replaceMaterial(mesh, () =>
              new THREE.MeshStandardMaterial({
                color: new THREE.Color('#111111'),
                roughness: 0.42,
                metalness: 0.1,
                envMapIntensity: 0.5,
              })
            )
          }
        }

        if (nameLower.includes('crystals')) {
          const visible = activeCockadeType === 'crystal'
          mesh.visible = visible
          if (visible) {
            replaceMaterial(mesh, () =>
              new THREE.MeshPhysicalMaterial({
                color: isGoldCockade ? new THREE.Color('#f8e6c3') : new THREE.Color('#f3f8ff'),
                metalness: 0.08,
                roughness: 0.04,
                transmission: 0.92,
                thickness: 0.4,
                ior: 1.5,
                transparent: true,
                opacity: 0.96,
                envMapIntensity: 1.35,
                side: THREE.DoubleSide,
              })
            )
          }
        }
      }
    })

    // Dev logging (only in development) to help identify mesh names
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.log('[CapModel3D] All mesh names:', allMeshes)
      if (activePatterns.length && foundVariantMeshes.length === 0) {
        // eslint-disable-next-line no-console
        console.warn(
          `[CapModel3D] No meshes matched active variant ("${modelId}"). Update VARIANT_PARTS with real substrings from the list above. Active patterns: ${activePatterns.join(', ')}`
        )
      }
    }
  }, [
    modelId,
    allVariantPatterns,
    upperPiping,
    lowerPiping,
    kokard,
    kokardTextures.fabric_gold,
    kokardTextures.metal_gold,
    kokardTextures.metal_silver,
    kokardTextures.crystal_gold,
    kokardTextures.crystal_silver,
  ])

  return <group ref={modelRef}>{<primitive object={clonedScene} dispose={null} />}</group>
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

interface CapModel3DProps {
  modelId?: string
  upperPiping?: string
  lowerPiping?: string
  kokard?: KokardVariant
}

export default function CapModel3D({ modelId = 'uppsala', upperPiping = 'none', lowerPiping = 'none', kokard = 'fabric_gold' }: CapModel3DProps) {
  // If you have separate GLBs for each variant, put their paths here; otherwise they all use the same base file.
  const MODEL_URLS: Record<string, string> = {
    uppsala: '/models/product.glb',
    lund: '/models/product.glb', // change to '/models/lund.glb' if exists
    goteborg: '/models/product.glb', // change accordingly
  }
  const modelUrl = MODEL_URLS[modelId] || '/models/product.glb'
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
              url={modelUrl}
              onReady={handleModelReady}
              modelId={modelId}
              upperPiping={upperPiping}
              lowerPiping={lowerPiping}
              kokard={kokard}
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