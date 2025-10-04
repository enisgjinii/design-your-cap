"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import clsx from "clsx"
import Image from "next/image"

export type PipingOption = {
  id: string
  label: string
  price?: string
  preview?: string // image path for thumbnail
  color?: string   // hex or css color for quick swatch
  metallic?: boolean
}

const upperOptions: PipingOption[] = [
  { id: "none", label: "Ingen", price: "0 kr" },
  { id: "silver_metallic", label: "Silver metallic", price: "+99 kr", color: "#c0c0c0", metallic: true },
  { id: "gold_metallic", label: "Gold metallic", price: "+99 kr", color: "#d4af37", metallic: true, preview: "/images/upper_piping_upper_piping_gold_metallic.png" },
  { id: "gul", label: "Gul", price: "+59 kr", color: "#e1c300" },
  { id: "rod", label: "Röd", price: "+59 kr", color: "#a80000", preview: "/images/upper_piping_upper_piping_red.png" },
  { id: "rosa", label: "Rosa", price: "+59 kr", color: "#d67aa8", preview: "/images/upper_piping_upper_piping_pink.png" },
  { id: "lila", label: "Lila", price: "+59 kr", color: "#5d3d8c" },
  { id: "bla", label: "Blå", price: "+59 kr", color: "#0d4d94", preview: "/images/upper_piping_upper_piping_blue.png" },
  { id: "gron", label: "Grön", price: "+59 kr", color: "#0d6f4f", preview: "/images/upper_piping_upper_piping_green.png" },
  { id: "svart", label: "Svart", price: "+59 kr", color: "#111" },
]

const lowerOptions: PipingOption[] = upperOptions.map(o => ({
  ...o,
  preview: o.preview ? o.preview.replace('upper_piping_upper_piping', 'lower_piping_lower_piping') : o.preview
}))

interface PasspoalSelectorProps {
  upperValue: string
  lowerValue: string
  onSelectUpper: (id: string) => void
  onSelectLower: (id: string) => void
  onBack: () => void
  onNext?: () => void
}

export default function PasspoalSelector({ upperValue, lowerValue, onSelectUpper, onSelectLower, onBack, onNext }: PasspoalSelectorProps) {
  const Swatch = ({ option, active }: { option: PipingOption; active: boolean }) => (
    <div
      className={clsx(
        "w-12 h-12 border flex items-center justify-center text-neutral-500 text-xs",
        active ? "border-neutral-900" : "border-neutral-300"
      )}
    >
      {option.preview ? (
        <Image
          src={option.preview}
          alt={option.label}
          width={48}
          height={48}
          className="object-contain"
        />
      ) : option.color ? (
        <div
          className="w-full h-full"
          style={{
            background: option.color,
            backgroundImage: option.metallic
              ? "linear-gradient(135deg,rgba(255,255,255,0.6),rgba(255,255,255,0) 40%), linear-gradient(45deg,rgba(0,0,0,0.25),rgba(0,0,0,0) 60%)"
              : undefined,
            backgroundBlendMode: option.metallic ? "overlay" : undefined,
          }}
        />
      ) : (
        <X className="w-4 h-4" />
      )}
    </div>
  )

  const Section = ({
    title,
    description,
    value,
    onSelect,
    options,
  }: {
    title: string
    description: string
    value: string
    onSelect: (id: string) => void
    options: PipingOption[]
  }) => (
    <div className="mb-12">
      <h2 className="font-serif text-xl mb-1 tracking-tight">{title}</h2>
      <p className="text-neutral-500 text-xs mb-4 leading-relaxed">{description}</p>
      <div className="space-y-3">
        {options.map((opt) => {
          const active = value === opt.id
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className={clsx(
                "w-full flex items-center gap-4 p-3 border transition-colors text-left",
                active ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-300"
              )}
            >
              <Swatch option={opt} active={active} />
              <div className="flex-1">
                <div className="font-serif text-base leading-tight">{opt.label}</div>
              </div>
              <div className="text-xs text-neutral-500 whitespace-nowrap">{opt.price}</div>
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6 -mt-2">
        <button onClick={onBack} className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 text-xs tracking-wider uppercase">
          <ChevronLeft className="w-4 h-4" /> TILLBAKA
        </button>
        <button onClick={onNext} className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 text-xs tracking-wider uppercase">
          NÄSTA <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto pr-1 pb-12">
        <Section
          title="Passpoal uppe"
          description="Välj passpoal design för ovansidan av mössan."
          value={upperValue}
          onSelect={onSelectUpper}
          options={upperOptions}
        />
        <hr className="my-10" />
        <Section
          title="Passpoal nere"
          description="Välj passpoal design för undersidan av mössan."
          value={lowerValue}
          onSelect={onSelectLower}
          options={lowerOptions}
        />
      </div>
    </div>
  )
}
