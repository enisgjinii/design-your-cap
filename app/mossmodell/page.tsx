"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

const capModels = [
  {
    id: "uppsala",
    name: "Uppsala",
    price: "599 kr",
    image: "/images/cap-models/uppsala.png",
  },
  {
    id: "lund",
    name: "Lund",
    price: "599 kr",
    image: "/images/cap-models/lund.png",
  },
  {
    id: "goteborg",
    name: "Göteborg",
    price: "599 kr",
    image: "/images/cap-models/goteborg.png",
  },
]

export default function MossmodellPage() {
  const [selectedModel, setSelectedModel] = useState("uppsala")

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
        <Link href="/" className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          <span className="text-xs tracking-wider uppercase">TILLBAKA</span>
        </Link>

        <button className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors">
          <span className="text-xs tracking-wider uppercase">NÄSTA</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="max-w-xl mx-auto px-6 py-8">
        <h1 className="font-serif text-3xl mb-2 tracking-tight">Mössmodell</h1>
        <p className="text-neutral-600 text-sm mb-8 leading-relaxed">
          Börja med att välja den mössmodell du vill designa.
        </p>

        {/* Cap model options */}
        <div className="space-y-3">
          {capModels.map((model) => (
            <button
              key={model.id}
              onClick={() => setSelectedModel(model.id)}
              className={`w-full flex items-center gap-4 p-3 border-2 transition-all ${
                selectedModel === model.id
                  ? "border-neutral-900 bg-neutral-50"
                  : "border-neutral-200 hover:border-neutral-300 bg-white"
              }`}
            >
              {/* Model image */}
              <div className="w-20 h-20 bg-neutral-100 flex-shrink-0 flex items-center justify-center relative">
                <Image
                  src={model.image || "/placeholder.svg"}
                  alt={model.name}
                  width={64}
                  height={64}
                  className="object-contain"
                />
              </div>

              {/* Model name */}
              <div className="flex-1 text-left">
                <h3 className="font-serif text-xl">{model.name}</h3>
              </div>

              {/* Price */}
              <div className="text-neutral-600 text-sm">{model.price}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
