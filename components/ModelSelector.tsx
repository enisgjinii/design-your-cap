"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import { useState } from "react"

export type CapModel = {
  id: string
  name: string
  price: string
  image: string
}

interface ModelSelectorProps {
  models: CapModel[]
  selectedModel: string
  onSelect: (id: string) => void
  onBack: () => void
  onNext?: () => void
}

export default function ModelSelector({ models, selectedModel, onSelect, onBack, onNext }: ModelSelectorProps) {
  // local hover state (optional future use)
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200 mb-6 -mt-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="text-xs tracking-wider uppercase">TILLBAKA</span>
        </button>

        <button
          onClick={onNext}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors"
        >
          <span className="text-xs tracking-wider uppercase">NÄSTA</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        <h2 className="font-serif text-2xl mb-2 tracking-tight">Mössmodell</h2>
        <p className="text-neutral-600 text-sm mb-6 leading-relaxed">
          Börja med att välja den mössmodell du vill designa.
        </p>

        <div className="space-y-3">
          {models.map((model) => {
            const active = selectedModel === model.id
            return (
              <button
                key={model.id}
                onClick={() => onSelect(model.id)}
                onMouseEnter={() => setHovered(model.id)}
                onMouseLeave={() => setHovered(null)}
                className={`w-full flex items-center gap-4 p-3 border-2 transition-all text-left group ${
                  active
                    ? "border-neutral-900 bg-neutral-50"
                    : "border-neutral-200 hover:border-neutral-300 bg-white"
                }`}
              >
                <div className="w-20 h-20 bg-neutral-100 flex-shrink-0 flex items-center justify-center relative">
                  <Image
                    src={model.image || "/placeholder.svg"}
                    alt={model.name}
                    width={64}
                    height={64}
                    className="object-contain"
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-serif text-xl leading-tight">{model.name}</h3>
                </div>
                <div className="text-neutral-600 text-sm whitespace-nowrap">{model.price}</div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
