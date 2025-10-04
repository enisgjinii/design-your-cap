import { ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import CapModel3D from "@/components/CapModel3D"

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

export default function Page() {
  return (
    <div className="h-screen bg-neutral-100 flex lg:flex-row flex-col overflow-hidden">
      {/* Left side - Aggressive center 3D Cap model */}
      <div className="lg:flex-[1.2] lg:h-full h-1/2 flex items-center justify-center p-2 lg:p-4 relative bg-gradient-to-br from-neutral-50 to-neutral-200">
        <div className="w-full h-full">
          <CapModel3D />
        </div>
      </div>

      {/* Right side - Scrollable customization menu */}
      <div className="lg:flex-1 lg:h-full h-1/2 bg-white flex flex-col shadow-lg">
        {/* Fixed header */}
        <div className="flex-shrink-0 p-6 lg:p-8 border-b border-neutral-200">
          <h1 className="font-serif text-3xl lg:text-5xl mb-2 tracking-tight">DESIGNA DIN MÖSSA</h1>
          <p className="text-neutral-600 leading-relaxed">
            Här designar du din egen studentmössa med dina personliga val.
          </p>
        </div>

        {/* Scrollable categories */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <div className="space-y-4 w-full">
            {capOptions.map((option) => {
              const Component = option.id === "model" ? Link : "button"
              const linkProps = option.id === "model" ? { href: "/mossmodell" } : {}

              return (
                <Component
                  key={option.id}
                  {...linkProps}
                  className="w-full flex items-center gap-4 p-4 bg-neutral-50 hover:bg-neutral-100 transition-colors group"
                >
                  {/* Icon placeholder */}
                  <div className="w-16 h-16 lg:w-20 lg:h-20 bg-neutral-200 flex-shrink-0 flex items-center justify-center relative">
                    <Image
                      src={option.icon || "/placeholder.svg"}
                      alt={option.title}
                      width={48}
                      height={48}
                      className="object-contain"
                    />
                  </div>

                  {/* Text content */}
                  <div className="flex-1 text-left">
                    <h3 className="font-serif text-lg lg:text-xl mb-1">{option.title}</h3>
                    <p className="text-neutral-500 text-sm">{option.subtitle}</p>
                  </div>

                  {/* Chevron */}
                  <ChevronRight className="w-5 h-5 lg:w-6 lg:h-6 text-neutral-400 group-hover:text-neutral-600 transition-colors flex-shrink-0" />
                </Component>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
