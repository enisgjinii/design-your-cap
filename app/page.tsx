"use client"

import { ChevronRight, ChevronLeft } from "lucide-react"
import Image from "next/image"
import CapModel3D from "@/components/CapModel3D"
import { useState } from "react"
import ModelSelector from "@/components/ModelSelector"
import PasspoalSelector from "@/components/PasspoalSelector"
import KokardSelector, { kokardOptions, type KokardOption } from "@/components/KokardSelector"

const pipingLabelMap: Record<string, string> = {
  none: "Ingen",
  silver_metallic: "Silver metallic",
  gold_metallic: "Gold metallic",
  gul: "Gul",
  rod: "Röd",
  rosa: "Rosa",
  lila: "Lila",
  bla: "Blå",
  gron: "Grön",
  svart: "Svart",
}

const capOptions = [
  {
    id: "model",
    title: "Mössmodell",
    subtitle: "Uppsala",
    icon: "/images/cap-icons/mossmodell.png",
  },
  {
    id: "passpoal",
    title: "Passpoal",
    subtitle: "Ingen uppe, Ingen nere",
    icon: "/images/cap-icons/passpoal.png",
  },
  {
    id: "kokard",
    title: "Kokard",
    subtitle: "Gul/Tyg",
    icon: "/images/cap-icons/kokard.png",
  },
  {
    id: "sten",
    title: "Sten",
    subtitle: "Blå/Tyg",
    icon: "/images/cap-icons/sten.png",
  },
  {
    id: "skarm",
    title: "Skärm",
    subtitle: "Standard",
    icon: "/images/cap-icons/skarm.png",
  },
  {
    id: "svettband",
    title: "Svettband",
    subtitle: "Svart (konstläder)",
    icon: "/images/cap-icons/svettband.png",
  },
  {
    id: "rosett",
    title: "Rosett",
    subtitle: "Vit",
    icon: "/images/cap-icons/rosett.png",
  },
  {
    id: "foder",
    title: "Foder",
    subtitle: "Uppsala (Gul/Blå)",
    icon: "/images/cap-icons/foder.png",
  },
  {
    id: "brodyr-fram",
    title: "Brodyr fram - namnband",
    subtitle: "Ingen",
    icon: "/images/cap-icons/brodyr-fram.png",
  },
  {
    id: "brodyr-bak",
    title: "Brodyr bak",
    subtitle: "Ingen strimma, Ingen krona",
    icon: "/images/cap-icons/brodyr-bak.png",
  },
  {
    id: "toppemblem",
    title: "Toppemblem",
    subtitle: "Ingen",
    icon: "/images/cap-icons/toppemblem.png",
  },
  {
    id: "mosstorlck",
    title: "Mösstorlck",
    subtitle: "Ej vald",
    icon: "/images/cap-icons/mosstorlck.png",
  },
  {
    id: "tillbehor",
    title: "Tillbehör",
    subtitle: "Ej vald",
    icon: "/images/cap-icons/tillbehor.png",
  },
]

const capModels = [
  { id: "uppsala", name: "Uppsala", price: "599 kr", image: "/images/uppsala-free.png" },
  { id: "lund", name: "Lund", price: "599 kr", image: "/images/lund-free.png" },
  { id: "goteborg", name: "Göteborg", price: "599 kr", image: "/images/goteborg-free.png" },
]

export default function Page() {
  const [activeOption, setActiveOption] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string>("uppsala")
  const [upperPiping, setUpperPiping] = useState<string>("none")
  const [lowerPiping, setLowerPiping] = useState<string>("none")
  const [kokard, setKokard] = useState<KokardOption["id"]>("fabric_gold")

  const kokardLabel = kokardOptions.find((option) => option.id === kokard)?.label ?? "Gul/Tyg"

  return (
    <div className="h-screen bg-neutral-100 flex lg:flex-row flex-col overflow-hidden">
      {/* Left side - Aggressive center 3D Cap model */}
      <div className="lg:flex-[1.2] lg:h-full h-1/2 flex items-center justify-center p-2 lg:p-4 relative bg-gradient-to-br from-neutral-50 to-neutral-200">
        <div className="w-full h-full">
          <CapModel3D modelId={selectedModel} upperPiping={upperPiping} lowerPiping={lowerPiping} kokard={kokard} />
        </div>
      </div>

      {/* Right side - Scrollable customization menu */}
      <div className="lg:flex-1 lg:h-full h-1/2 bg-white flex flex-col shadow-lg">
        {/* Fixed header */}
        <div className="flex-shrink-0 p-6 lg:p-8 border-b border-neutral-200">
          {activeOption === null && (
            <>
              <h1 className="font-serif text-3xl lg:text-5xl mb-2 tracking-tight">DESIGNA DIN MÖSSA</h1>
              <p className="text-neutral-600 leading-relaxed">
                Här designar du din egen studentmössa med dina personliga val.
              </p>
            </>
          )}
          {activeOption === "model" && (
            <div className="flex items-center gap-2 text-sm text-neutral-500">
              <button
                onClick={() => setActiveOption(null)}
                className="flex items-center gap-1 text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Tillbaka
              </button>
              <span className="text-neutral-400">/</span>
              <span>Mössmodell</span>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          {activeOption === null && (
            <div className="space-y-4 w-full">
              {capOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setActiveOption(option.id)}
                  className="w-full flex items-center gap-4 p-4 bg-neutral-50 hover:bg-neutral-100 transition-colors group text-left"
                >
                  <div className="w-16 h-16 lg:w-20 lg:h-20 bg-neutral-200 flex-shrink-0 flex items-center justify-center relative">
                    <Image
                      src={option.icon || "/placeholder.svg"}
                      alt={option.title}
                      width={48}
                      height={48}
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-serif text-lg lg:text-xl mb-1">{option.title}</h3>
                    <p className="text-neutral-500 text-sm">
                      {option.id === "passpoal"
                        ? `${pipingLabelMap[upperPiping] ?? upperPiping} uppe, ${pipingLabelMap[lowerPiping] ?? lowerPiping} nere`
                        : option.id === "kokard"
                        ? kokardLabel
                        : option.subtitle}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6 text-neutral-400 group-hover:text-neutral-600 transition-colors flex-shrink-0" />
                </button>
              ))}
            </div>
          )}
          {activeOption === "model" && (
            <ModelSelector
              models={capModels}
              selectedModel={selectedModel}
              onSelect={(id) => setSelectedModel(id)}
              onBack={() => setActiveOption(null)}
              onNext={() => setActiveOption(null)}
            />
          )}
          {activeOption === "passpoal" && (
            <PasspoalSelector
              upperValue={upperPiping}
              lowerValue={lowerPiping}
              onSelectUpper={(id) => setUpperPiping(id)}
              onSelectLower={(id) => setLowerPiping(id)}
              onBack={() => setActiveOption(null)}
              onNext={() => setActiveOption(null)}
            />
          )}
          {activeOption === "kokard" && (
            <KokardSelector
              value={kokard}
              onSelect={(id) => setKokard(id)}
              onBack={() => setActiveOption(null)}
              onNext={() => setActiveOption(null)}
            />
          )}
          {activeOption === null && (
            <></>
          )}
        </div>
      </div>
    </div>
  )
}
