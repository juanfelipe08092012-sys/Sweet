import { useState } from 'react';
import { Cookie } from 'lucide-react';
import { STORY_IMAGE, STORY_PILLARS } from '../data/sweetDistrict';

export function StorySection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="historia"
      className="scroll-mt-16 border-t border-[#D2CBBE] bg-[#ECE8DE] py-16 sm:py-20 lg:py-24"
      aria-labelledby="historia-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <h2
              id="historia-heading"
              className="font-display text-3xl leading-tight text-[#153B96] text-balance sm:text-4xl"
            >
              Nuestra Historia
            </h2>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-[#0E2356]">
              Sweet District nació entre libretas llenas de pruebas, hornos caseros y la idea
              simple de recuperar el espíritu cálido de las panaderías clásicas de barrio con un
              guiño retro y mucha personalidad.
            </p>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-[#4B556B]">
              Cada mañana doramos nuestra mantequilla hasta lograr notas de nuez tostada,
              mezclamos chocolates de origen y dejamos descansar la masa en frío durante un día
              completo. El resultado son galletas gruesas, crujientes en la orilla y suaves por
              dentro, pensadas para abrirse aún tibias.
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#D2CBBE] bg-[#E5E0D5] lg:h-full">
              {imgFailed ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#ECE8DE] to-[#DDD9CE] text-[#153B96]">
                  <Cookie className="h-10 w-10" aria-hidden="true" />
                  <span className="font-display text-xl">Sweet District</span>
                </div>
              ) : (
                <img
                  src={STORY_IMAGE}
                  alt="Caja abierta con seis galletas artesanales surtidas de Sweet District"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </div>

        {/* Full-width craftsmanship strip */}
        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#D2CBBE] pt-10 sm:grid-cols-3">
          {STORY_PILLARS.map((pillar) => (
            <div key={pillar.title}>
              <p className="font-display text-2xl text-[#153B96] tabular-nums">{pillar.value}</p>
              <h3 className="mt-1 text-base font-semibold text-[#0E2356]">{pillar.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B556B]">{pillar.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
