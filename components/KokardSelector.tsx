"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import clsx from "clsx"
import Image from "next/image"

type KokardVariant =
  | "fabric_gold"
  | "metal_silver"
  | "metal_gold"
  | "crystal_silver"
  | "crystal_gold"

export type KokardOption = {
  id: KokardVariant
  label: string
  price: string
}

export const kokardOptions: KokardOption[] = [
  { id: "fabric_gold", label: "Gul/Tyg", price: "0 kr" },
  { id: "metal_silver", label: "Metallkokard / Silver", price: "249 kr" },
  { id: "metal_gold", label: "Metallkokard / Guld", price: "249 kr" },
  { id: "crystal_silver", label: "Kristallkokard / Silver", price: "249 kr" },
  { id: "crystal_gold", label: "Kristallkokard / Guld", price: "249 kr" },
]

interface KokardSelectorProps {
  value: KokardVariant
  onSelect: (id: KokardVariant) => void
  onBack: () => void
  onNext?: () => void
}

function FabricEmblem() {
  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className="w-12 h-12 rounded-full bg-[#d4a042] shadow-inner flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-[3px] border-[#f4d489] flex items-center justify-center">
          <div className="w-6 h-6 rounded-full bg-[#edc061] flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-[#c76a28]" />
          </div>
        </div>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
          <div
            key={index}
            className="absolute w-2.5 h-3 rounded-full bg-gradient-to-br from-[#f0d491] to-[#be8930]"
            style={{
              transform: `rotate(${index * 45}deg) translateY(-20px)`,
              transformOrigin: "50% 50%",
            }}
          />
        ))}
      </div>
    </div>
  )
}

function MetalEmblem({ tone }: { tone: "silver" | "gold" }) {
  const palette = tone === "silver"
    ? {
        outer: "bg-gradient-to-br from-[#f5f5f5] via-[#dcdcdc] to-[#b6b6b6]",
        ring: "border-[#e9e9e9]/60",
        core: "from-white to-[#c0c0c0]",
      }
    : {
        outer: "bg-gradient-to-br from-[#f8e29a] via-[#d8ab3f] to-[#9a6b0c]",
        ring: "border-[#f6d27c]/70",
        core: "from-[#ffeab5] to-[#c98817]",
      }

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className={clsx("w-12 h-12 rounded-full shadow-inner", palette.outer)} />
      <div className={clsx("absolute w-9 h-9 rounded-full border-[3px]", palette.ring)} />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className={clsx("w-4 h-4 rounded-full bg-gradient-to-br", palette.core)} />
      </div>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
        <div
          key={index}
          className="absolute w-1.5 h-4 rounded-full bg-white/40"
          style={{
            transform: `rotate(${index * 45}deg) translateY(-18px)`,
            transformOrigin: "50% 50%",
          }}
        />
      ))}
    </div>
  )
}

function CrystalEmblem({ tone }: { tone: "silver" | "gold" }) {
  const colors = tone === "silver"
    ? {
        diamond: "bg-gradient-to-br from-[#f7f7f7] via-[#d8d8d8] to-[#bfbfbf]",
        core: "bg-[#e4e4e4]",
      }
    : {
        diamond: "bg-gradient-to-br from-[#fff2c6] via-[#e7b95c] to-[#c28722]",
        core: "bg-[#f5d68c]",
      }

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className="absolute w-12 h-12 rounded-full border border-white/30 bg-white/10 backdrop-blur-[1px]" />
      <div className="relative w-9 h-9">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
          <span
            key={index}
            className={clsx(
              "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-5 rounded-sm",
              colors.diamond
            )}
            style={{ transform: `rotate(${index * 45}deg) translateY(-16px)` }}
          />
        ))}
        <div className={clsx("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full", colors.core)} />
      </div>
    </div>
  )
}

const IMAGE_MAP: Record<KokardVariant, string | null> = {
  fabric_gold: "/images/cloth_cockade_cloth_cockade_yellow.avif",
  metal_silver: "/images/metal_cockade_metal_cockade_silver.avif",
  metal_gold: "/images/metal_cockade_metal_cockade_gold.avif",
  crystal_silver: "/images/crystal_cockade_crystal_cockade_silver.avif",
  crystal_gold: "/images/crystal_cockade_crystal_cockade_gold.avif",
}

const KokardPreview = ({ variant }: { variant: KokardVariant }) => {
  const img = IMAGE_MAP[variant]
  if (img) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Image src={img} alt={variant} width={56} height={56} className="object-contain" />
      </div>
    )
  }

  switch (variant) {
    case "fabric_gold":
      return <FabricEmblem />
    case "metal_silver":
      return <MetalEmblem tone="silver" />
    case "metal_gold":
      return <MetalEmblem tone="gold" />
    case "crystal_silver":
      return <CrystalEmblem tone="silver" />
    case "crystal_gold":
      return <CrystalEmblem tone="gold" />
    default:
      return null
  }
}

export default function KokardSelector({ value, onSelect, onBack, onNext }: KokardSelectorProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6 -mt-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 text-xs tracking-wider uppercase"
        >
          <ChevronLeft className="w-4 h-4" /> Tillbaka
        </button>
        <button
          onClick={onNext}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 text-xs tracking-wider uppercase"
        >
          Nästa <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="mb-8">
        <h2 className="font-serif text-xl mb-1 tracking-tight">Kokard</h2>
        <p className="text-neutral-500 text-xs leading-relaxed">
          Välj kokard – symbolen som pryder framsidan av din mössa.
        </p>
      </div>

      <div className="space-y-3 flex-1 overflow-y-auto pr-1 pb-12">
        {kokardOptions.map((option) => {
          const active = option.id === value
          return (
            <button
              key={option.id}
              onClick={() => onSelect(option.id)}
              className={clsx(
                "w-full flex items-center gap-4 p-3 border transition-colors text-left",
                active ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300"
              )}
            >
              <div
                className={clsx(
                  "w-16 h-16 flex items-center justify-center bg-neutral-100",
                  active ? "ring-2 ring-neutral-900 ring-offset-1 ring-offset-white" : ""
                )}
              >
                <div className="w-14 h-14">
                  <KokardPreview variant={option.id} />
                </div>
              </div>
              <div className="flex-1">
                <div className="font-serif text-base leading-tight">{option.label}</div>
              </div>
              <div className="text-xs text-neutral-500 whitespace-nowrap">{option.price}</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
