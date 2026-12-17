import { useEffect, useState } from 'react'
import {
  Heart,
  Moon,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react'
import type { Translations } from '../../i18n/translations'
import type { Language, PetKind, PetState } from '../../types'
import {
  WidgetSettingsButton,
  WidgetSettingsModal,
} from '../WidgetSettingsModal'

interface PetWidgetProps {
  petState: PetState
  colSpan: number
  rowSpan: number
  language: Language
  t: Translations
  onUpdatePet: (next: PetState) => void
}

type PetReaction = 'idle' | 'pet' | 'feed' | 'play' | 'sleep'

const PHRASES: Record<
  PetKind,
  Record<Language, Record<'pet' | 'feed' | 'play' | 'wake' | 'sleep', string[]>>
> = {
  lana: {
    es: {
      pet: ['Purrr~', 'Miau ♡', '*ronronea feliz*'],
      feed: ['¡Qué rico!', 'Ñam ñam~', '¡Más latita!'],
      play: ['*caza el ovillo*', '¡Miau!', '*salta ágil*'],
      wake: ['*se estira*', 'Miau, ¡buenos días!'],
      sleep: ['Zzz… purr…'],
    },
    ca: {
      pet: ['Purrr~', 'Mèu ♡', '*ronca feliç*'],
      feed: ['Què bo!', 'Nyam nyam~', 'Més menjar!'],
      play: ['*caça el cabdell*', 'Mèu!', '*salta àgil*'],
      wake: ['*s’estira*', 'Mèu, bon dia!'],
      sleep: ['Zzz… purr…'],
    },
    en: {
      pet: ['Purrr~', 'Meow ♡', '*happy purrs*'],
      feed: ['Yummy!', 'Nom nom~', 'More treats!'],
      play: ['*chases yarn*', 'Meow!', '*pounces*'],
      wake: ['*big stretch*', 'Meow, awake!'],
      sleep: ['Zzz… purr…'],
    },
  },
  olaf: {
    es: {
      pet: ['¡Guau! ♡', '*mueve la colita*', '¡Más mimos!'],
      feed: ['¡Chuche!', 'Ñam ñam~', '¡Qué rico!'],
      play: ['¡La pelota!', '¡Guau guau!', '*da saltitos*'],
      wake: ['¡Listo para jugar!', '¡Guau!'],
      sleep: ['Zzz… *suspira*'],
    },
    ca: {
      pet: ['Bup! ♡', '*mou la cueta*', 'Més mimos!'],
      feed: ['Llaminadura!', 'Nyam nyam~', 'Què bo!'],
      play: ['La pilota!', 'Bup bup!', '*fa saltets*'],
      wake: ['Llest per jugar!', 'Bup!'],
      sleep: ['Zzz… *sospira*'],
    },
    en: {
      pet: ['Woof! ♡', '*wags tail*', 'More pets!'],
      feed: ['Treat!', 'Nom nom~', 'So good!'],
      play: ['Ball!!', 'Woof woof!', '*happy hops*'],
      wake: ['Ready to play!', 'Woof!'],
      sleep: ['Zzz… *soft sigh*'],
    },
  },
}

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)))
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** Custom animated SVG illustration inspired by Lana (green-eyed brown tabby cat) */
function LanaIllustration({
  reaction,
  blinking,
  className = 'h-24 w-24',
}: {
  reaction: PetReaction
  blinking: boolean
  className?: string
}) {
  const isSleeping = reaction === 'sleep'
  const isHappy = reaction === 'pet' || reaction === 'feed'
  const isBouncing = reaction === 'play' || reaction === 'feed'
  const fastTail = reaction === 'pet' || reaction === 'play'

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Lana"
    >
      {/* Soft ground shadow */}
      <ellipse cx="60" cy="108" rx="30" ry="6" fill="currentColor" opacity="0.1" />

      {/* Striped tabby tail */}
      <g className={fastTail ? 'pet-tail-fast' : 'pet-tail'}>
        <path
          d="M84 94 C104 90, 110 70, 102 54"
          stroke="#7C6A5B"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M95 85 C98 83, 100 81, 102 79 M103 71 C105 69, 106 67, 106 65 M102 58 L103 55"
          stroke="#3E332B"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>

      <g className={isBouncing ? 'pet-bounce' : 'pet-breathe'}>
        {/* Body */}
        <ellipse cx="60" cy="86" rx="25" ry="20" fill="#8B7867" />
        {/* Warm cream chest */}
        <ellipse cx="60" cy="88" rx="14" ry="14" fill="#EFE7DC" />
        {/* Body tabby stripes */}
        <path
          d="M38 82 C42 80, 45 80, 47 82 M73 82 C75 80, 78 80, 82 82"
          stroke="#4F4238"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Little front paws */}
        <ellipse cx="48" cy="103" rx="6.5" ry="4.5" fill="#A59280" />
        <ellipse cx="72" cy="103" rx="6.5" ry="4.5" fill="#A59280" />
        <path
          d="M46 104 L46 106 M50 104 L50 106 M70 104 L70 106 M74 104 L74 106"
          stroke="#6A5A4D"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Pointed ears */}
        <path
          d="M35 45 L30 19 L51 33 Z"
          fill="#8B7867"
          stroke="#5C4D41"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M36 40 L33 25 L46 34 Z" fill="#E8CFC7" />
        <path
          d="M85 45 L90 19 L69 33 Z"
          fill="#8B7867"
          stroke="#5C4D41"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M84 40 L87 25 L74 34 Z" fill="#E8CFC7" />

        {/* Head */}
        <ellipse cx="60" cy="54" rx="28" ry="23" fill="#9A8776" />

        {/* Forehead tabby "M" stripes */}
        <path
          d="M52 34 L55 41 L60 36 L65 41 L68 34"
          stroke="#4A3E35"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 48 L43 50 M35 55 L42 56 M84 48 L77 50 M85 55 L78 56"
          stroke="#4A3E35"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Soft cream muzzle & chin */}
        <ellipse cx="60" cy="64" rx="13" ry="9" fill="#F2ECE4" />

        {/* Eyes */}
        {isSleeping ? (
          <>
            <path
              d="M42 53 Q47 57 52 53"
              stroke="#3A312B"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M68 53 Q73 57 78 53"
              stroke="#3A312B"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : isHappy || blinking ? (
          <>
            <path
              d="M42 54 Q47 48 52 54"
              stroke="#3A312B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M68 54 Q73 48 78 54"
              stroke="#3A312B"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            {/* Signature bright emerald-green eyes */}
            <ellipse
              cx="47"
              cy="52"
              rx="6.2"
              ry="6"
              fill="#7CD48E"
              stroke="#3A312B"
              strokeWidth="1.4"
            />
            <ellipse cx="47" cy="52" rx="2.6" ry="4.5" fill="#1C1917" />
            <circle cx="45.2" cy="49.8" r="1.6" fill="#FFFFFF" />

            <ellipse
              cx="73"
              cy="52"
              rx="6.2"
              ry="6"
              fill="#7CD48E"
              stroke="#3A312B"
              strokeWidth="1.4"
            />
            <ellipse cx="73" cy="52" rx="2.6" ry="4.5" fill="#1C1917" />
            <circle cx="71.2" cy="49.8" r="1.6" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy cheeks when happy */}
        {isHappy && (
          <>
            <ellipse cx="38" cy="59" rx="4" ry="2.2" fill="#F294A0" opacity="0.55" />
            <ellipse cx="82" cy="59" rx="4" ry="2.2" fill="#F294A0" opacity="0.55" />
          </>
        )}

        {/* Pink nose with dark outline */}
        <path
          d="M56.5 59.5 Q60 58 63.5 59.5 L60 63.5 Z"
          fill="#DF7B82"
          stroke="#4A3E35"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />

        {/* Cute cat mouth */}
        <path
          d="M60 63.5 L60 65.5 M56 66.5 Q58 68.5 60 65.5 Q62 68.5 64 66.5"
          stroke="#4A3E35"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Long white whiskers */}
        <path
          d="M46 61 L22 57 M46 64 L21 64 M47 67 L25 71"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.92"
        />
        <path
          d="M74 61 L98 57 M74 64 L99 64 M73 67 L95 71"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.92"
        />
      </g>

      {/* Reaction props */}
      {reaction === 'feed' && (
        <g className="pet-float-up" transform="translate(82, 74)">
          <path
            d="M0 6 C5 0, 14 0, 18 6 C14 12, 5 12, 0 6 Z M18 6 L23 2 L23 10 Z"
            fill="#60A5FA"
          />
          <circle cx="5" cy="5.5" r="1.2" fill="#FFFFFF" />
        </g>
      )}
      {reaction === 'play' && (
        <g className="pet-bounce" transform="translate(86, 82)">
          <circle cx="9" cy="9" r="8" fill="#F472B6" />
          <path
            d="M3 7 Q9 11 15 6 M4 12 Q9 8 14 13"
            stroke="#FCE7F3"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}
      {reaction === 'pet' && (
        <g className="pet-float-up">
          <path
            d="M88 26 C88 22, 94 22, 94 26 C94 22, 100 22, 100 26 C100 31, 94 34, 94 36 C94 34, 88 31, 88 26 Z"
            fill="#F43F5E"
          />
          <path
            d="M20 34 C20 31, 24.5 31, 24.5 34 C24.5 31, 29 31, 29 34 C29 37.5, 24.5 40, 24.5 41.5 C24.5 40, 20 37.5, 20 34 Z"
            fill="#FB7185"
          />
        </g>
      )}
      {isSleeping && (
        <g className="pet-zzz" fill="currentColor" opacity="0.7">
          <text x="86" y="34" fontSize="13" fontWeight="700">
            z
          </text>
          <text x="95" y="24" fontSize="16" fontWeight="700">
            Z
          </text>
        </g>
      )}
    </svg>
  )
}

/** Custom animated SVG illustration inspired by Olaf (fluffy white little dog) */
function OlafIllustration({
  reaction,
  blinking,
  className = 'h-24 w-24',
}: {
  reaction: PetReaction
  blinking: boolean
  className?: string
}) {
  const isSleeping = reaction === 'sleep'
  const isHappy = reaction === 'pet' || reaction === 'feed'
  const isBouncing = reaction === 'play' || reaction === 'feed'
  const fastTail = reaction === 'pet' || reaction === 'play'

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Olaf"
    >
      {/* Soft ground shadow */}
      <ellipse cx="60" cy="108" rx="30" ry="6" fill="currentColor" opacity="0.1" />

      {/* Fluffy curly white tail */}
      <g className={fastTail ? 'pet-tail-fast' : 'pet-tail'}>
        <circle
          cx="91"
          cy="78"
          r="9"
          fill="#FAF8F5"
          stroke="#D6CFC4"
          strokeWidth="1.6"
        />
        <circle cx="96" cy="72" r="6" fill="#FFFFFF" stroke="#D6CFC4" strokeWidth="1.4" />
      </g>

      <g className={isBouncing ? 'pet-bounce' : 'pet-breathe'}>
        {/* Fluffy cloud-like white body */}
        <ellipse
          cx="60"
          cy="86"
          rx="25"
          ry="19"
          fill="#FCFBF8"
          stroke="#D6CFC4"
          strokeWidth="1.6"
        />
        {/* Fluffy paws */}
        <ellipse
          cx="48"
          cy="102"
          rx="7"
          ry="5"
          fill="#F5F0E8"
          stroke="#D6CFC4"
          strokeWidth="1.4"
        />
        <ellipse
          cx="72"
          cy="102"
          rx="7"
          ry="5"
          fill="#F5F0E8"
          stroke="#D6CFC4"
          strokeWidth="1.4"
        />

        {/* Fluffy floppy ears */}
        <ellipse
          cx="32"
          cy="56"
          rx="10"
          ry="15"
          transform="rotate(14 32 56)"
          fill="#F4EFE7"
          stroke="#D6CFC4"
          strokeWidth="1.6"
        />
        <ellipse
          cx="88"
          cy="56"
          rx="10"
          ry="15"
          transform="rotate(-14 88 56)"
          fill="#F4EFE7"
          stroke="#D6CFC4"
          strokeWidth="1.6"
        />

        {/* Fluffy scalloped white head */}
        <circle cx="44" cy="39" r="14" fill="#FFFFFF" stroke="#D6CFC4" strokeWidth="1.4" />
        <circle cx="76" cy="39" r="14" fill="#FFFFFF" stroke="#D6CFC4" strokeWidth="1.4" />
        <circle cx="60" cy="34" r="16" fill="#FFFFFF" stroke="#D6CFC4" strokeWidth="1.4" />
        <ellipse
          cx="60"
          cy="54"
          rx="26"
          ry="22"
          fill="#FFFFFF"
          stroke="#D6CFC4"
          strokeWidth="1.5"
        />
        {/* Inner fluff blend to hide internal strokes */}
        <ellipse cx="60" cy="51" rx="24" ry="19" fill="#FFFFFF" />
        <circle cx="60" cy="36" r="14" fill="#FFFFFF" />
        <circle cx="45" cy="41" r="12" fill="#FFFFFF" />
        <circle cx="75" cy="41" r="12" fill="#FFFFFF" />

        {/* Warm cream snout fluff */}
        <ellipse cx="60" cy="63" rx="12" ry="8.5" fill="#F3EAE0" />

        {/* Eyes */}
        {isSleeping ? (
          <>
            <path
              d="M44 52 Q48 56 52 52"
              stroke="#272320"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M68 52 Q72 56 76 52"
              stroke="#272320"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </>
        ) : isHappy || blinking ? (
          <>
            <path
              d="M44 53 Q48 48 52 53"
              stroke="#272320"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M68 53 Q72 48 76 53"
              stroke="#272320"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="48" cy="51" r="4.3" fill="#1F1C1A" />
            <circle cx="46.8" cy="49.5" r="1.4" fill="#FFFFFF" />
            <circle cx="72" cy="51" r="4.3" fill="#1F1C1A" />
            <circle cx="70.8" cy="49.5" r="1.4" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy cheeks when petted */}
        {isHappy && (
          <>
            <ellipse cx="39" cy="58" rx="4" ry="2.2" fill="#F294A0" opacity="0.5" />
            <ellipse cx="81" cy="58" rx="4" ry="2.2" fill="#F294A0" opacity="0.5" />
          </>
        )}

        {/* Black button nose */}
        <ellipse cx="60" cy="58.5" rx="4.4" ry="3.2" fill="#231F1D" />
        <ellipse cx="58.8" cy="57.4" rx="1.2" ry="0.7" fill="#FFFFFF" opacity="0.45" />

        {/* Happy smiling mouth & tiny pink tongue */}
        {isSleeping ? (
          <path
            d="M56 64 Q60 66 64 64"
            stroke="#3B332E"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ) : (
          <>
            <path
              d="M54 63.5 Q60 69 66 63.5"
              fill="#4A2E2B"
              stroke="#2D2622"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M57.5 65.5 Q60 72 62.5 65.5 Z"
              fill="#F28496"
            />
          </>
        )}
      </g>

      {/* Reaction props */}
      {reaction === 'feed' && (
        <g className="pet-float-up" transform="translate(82, 74)">
          <rect
            x="5"
            y="4"
            width="14"
            height="6"
            rx="2"
            fill="#F5E6D3"
            stroke="#C7B299"
            strokeWidth="1.2"
          />
          <circle cx="5" cy="4.5" r="3" fill="#F5E6D3" stroke="#C7B299" strokeWidth="1.2" />
          <circle cx="5" cy="9.5" r="3" fill="#F5E6D3" stroke="#C7B299" strokeWidth="1.2" />
          <circle cx="19" cy="4.5" r="3" fill="#F5E6D3" stroke="#C7B299" strokeWidth="1.2" />
          <circle cx="19" cy="9.5" r="3" fill="#F5E6D3" stroke="#C7B299" strokeWidth="1.2" />
        </g>
      )}
      {reaction === 'play' && (
        <g className="pet-bounce" transform="translate(86, 82)">
          <circle cx="9" cy="9" r="7.5" fill="#A3E635" stroke="#65A30D" strokeWidth="1.2" />
          <path
            d="M4 5 Q9 9 4 13 M14 5 Q9 9 14 13"
            stroke="#FFFFFF"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      )}
      {reaction === 'pet' && (
        <g className="pet-float-up">
          <path
            d="M88 24 C88 20, 94 20, 94 24 C94 20, 100 20, 100 24 C100 29, 94 32, 94 34 C94 32, 88 29, 88 24 Z"
            fill="#F43F5E"
          />
          <path
            d="M20 32 C20 29, 24.5 29, 24.5 32 C24.5 29, 29 29, 29 32 C29 35.5, 24.5 38, 24.5 39.5 C24.5 38, 20 35.5, 20 32 Z"
            fill="#FB7185"
          />
        </g>
      )}
      {isSleeping && (
        <g className="pet-zzz" fill="currentColor" opacity="0.7">
          <text x="86" y="34" fontSize="13" fontWeight="700">
            z
          </text>
          <text x="95" y="24" fontSize="16" fontWeight="700">
            Z
          </text>
        </g>
      )}
    </svg>
  )
}

export function PetWidget({
  petState,
  rowSpan,
  language,
  t,
  onUpdatePet,
}: PetWidgetProps) {
  const isCompactHeight = rowSpan === 1
  const [modalOpen, setModalOpen] = useState(false)
  const [tempReaction, setTempReaction] = useState<PetReaction | null>(null)
  const [speech, setSpeech] = useState<string | null>(null)
  const [blinking, setBlinking] = useState(false)

  // Gentle periodic blinking
  useEffect(() => {
    const id = window.setInterval(() => {
      setBlinking(true)
      window.setTimeout(() => setBlinking(false), 160)
    }, 4200)
    return () => window.clearInterval(id)
  }, [])

  // Gentle stat update on mount based on elapsed hours
  useEffect(() => {
    const elapsedHours = (Date.now() - petState.lastUpdatedAt) / (1000 * 60 * 60)
    if (elapsedHours < 0.5) return
    const hungerDrop = Math.floor(elapsedHours * 3.5)
    const happyDrop = Math.floor(elapsedHours * 2.5)
    const energyDelta = petState.sleeping
      ? Math.floor(elapsedHours * 18)
      : -Math.floor(elapsedHours * 2)

    if (hungerDrop === 0 && happyDrop === 0 && energyDelta === 0) return

    onUpdatePet({
      ...petState,
      hunger: clamp(petState.hunger - hungerDrop, 15, 100),
      happiness: clamp(petState.happiness - happyDrop, 20, 100),
      energy: clamp(petState.energy + energyDelta, 15, 100),
      lastUpdatedAt: Date.now(),
    })
  }, [])

  const triggerReaction = (
    reaction: PetReaction,
    phraseKey: 'pet' | 'feed' | 'play' | 'wake' | 'sleep',
  ) => {
    setTempReaction(reaction)
    const options = PHRASES[petState.pet][language][phraseKey]
    setSpeech(pickRandom(options))
    window.setTimeout(() => {
      setTempReaction(null)
    }, 1500)
    window.setTimeout(() => {
      setSpeech(null)
    }, 2400)
  }

  const handlePet = () => {
    onUpdatePet({
      ...petState,
      happiness: clamp(petState.happiness + 15),
      xp: petState.xp + 5,
      sleeping: false,
      lastUpdatedAt: Date.now(),
    })
    triggerReaction('pet', 'pet')
  }

  const handleFeed = () => {
    onUpdatePet({
      ...petState,
      hunger: clamp(petState.hunger + 25),
      happiness: clamp(petState.happiness + 5),
      xp: petState.xp + 5,
      sleeping: false,
      lastUpdatedAt: Date.now(),
    })
    triggerReaction('feed', 'feed')
  }

  const handlePlay = () => {
    onUpdatePet({
      ...petState,
      happiness: clamp(petState.happiness + 20),
      energy: clamp(petState.energy - 10, 10, 100),
      hunger: clamp(petState.hunger - 5, 10, 100),
      xp: petState.xp + 10,
      sleeping: false,
      lastUpdatedAt: Date.now(),
    })
    triggerReaction('play', 'play')
  }

  const handleToggleSleep = () => {
    const nextSleeping = !petState.sleeping
    onUpdatePet({
      ...petState,
      sleeping: nextSleeping,
      energy: nextSleeping
        ? clamp(petState.energy + 15)
        : petState.energy,
      lastUpdatedAt: Date.now(),
    })
    if (nextSleeping) {
      triggerReaction('sleep', 'sleep')
    } else {
      triggerReaction('pet', 'wake')
    }
  }

  const handleSelectPet = (pet: PetKind) => {
    if (pet === petState.pet) return
    onUpdatePet({
      ...petState,
      pet,
      sleeping: false,
      lastUpdatedAt: Date.now(),
    })
    setSpeech(null)
    setTempReaction(null)
  }

  const level = Math.floor(petState.xp / 50) + 1
  const petName = petState.pet === 'lana' ? 'Lana' : 'Olaf'
  const activeReaction: PetReaction =
    tempReaction ?? (petState.sleeping ? 'sleep' : 'idle')

  const renderPetSvg = (sizeClass: string) =>
    petState.pet === 'lana' ? (
      <LanaIllustration
        reaction={activeReaction}
        blinking={blinking}
        className={sizeClass}
      />
    ) : (
      <OlafIllustration
        reaction={activeReaction}
        blinking={blinking}
        className={sizeClass}
      />
    )

  const renderStatBars = () => (
    <div className="grid grid-cols-3 gap-2">
      <StatPill
        label={t.petStatHunger}
        value={petState.hunger}
        colorClass="bg-amber-500"
      />
      <StatPill
        label={t.petStatHappiness}
        value={petState.happiness}
        colorClass="bg-rose-500"
      />
      <StatPill
        label={t.petStatEnergy}
        value={petState.energy}
        colorClass="bg-emerald-500"
      />
    </div>
  )

  const renderActionButtons = (showLabels = true) => (
    <div className="grid grid-cols-4 gap-1.5">
      <button
        type="button"
        onClick={handlePet}
        title={t.petActionPet}
        className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--surface-subtle)] py-1.5 text-[var(--text)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        <Heart className="h-3.5 w-3.5 text-rose-500" />
        {showLabels && (
          <span className="truncate text-[10px] font-semibold">
            {t.petActionPet}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={handleFeed}
        title={t.petActionFeed}
        className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--surface-subtle)] py-1.5 text-[var(--text)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        <Utensils className="h-3.5 w-3.5 text-amber-500" />
        {showLabels && (
          <span className="truncate text-[10px] font-semibold">
            {t.petActionFeed}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={handlePlay}
        title={t.petActionPlay}
        className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--surface-subtle)] py-1.5 text-[var(--text)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        <Sparkles className="h-3.5 w-3.5 text-sky-500" />
        {showLabels && (
          <span className="truncate text-[10px] font-semibold">
            {t.petActionPlay}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={handleToggleSleep}
        title={petState.sleeping ? t.petActionWake : t.petActionSleep}
        className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[var(--surface-subtle)] py-1.5 text-[var(--text)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
      >
        {petState.sleeping ? (
          <Sun className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-indigo-400" />
        )}
        {showLabels && (
          <span className="truncate text-[10px] font-semibold">
            {petState.sleeping ? t.petActionWake : t.petActionSleep}
          </span>
        )}
      </button>
    </div>
  )

  return (
    <div className="group/pet relative flex h-full w-full flex-col justify-between overflow-hidden">
      <WidgetSettingsButton
        onClick={() => setModalOpen(true)}
        title={t.petSettingsTitle}
        className={`absolute right-0 top-0 z-10 ${
          isCompactHeight
            ? 'opacity-75 hover:opacity-100'
            : 'opacity-0 group-hover/pet:opacity-100 focus:opacity-100'
        }`}
      />

      {isCompactHeight ? (
        /* Ultra-compact 1-row layout: tap pet to pet directly, or open modal for full care */
        <div className="flex h-full items-center justify-between gap-2 pr-7">
          <button
            type="button"
            onClick={handlePet}
            title={t.petTapHint}
            className="relative flex shrink-0 items-center justify-center transition active:scale-95"
          >
            {renderPetSvg('h-20 w-20')}
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex min-w-0 flex-1 flex-col items-start justify-center gap-1 text-left"
          >
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold text-[var(--text)]">
                {petName}
              </span>
              <span className="rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                {t.petLevel(level)}
              </span>
            </div>
            <span className="truncate text-[11px] text-[var(--text-muted)]">
              {speech ??
                (petState.sleeping ? t.petSleepingStatus : t.petTapHint)}
            </span>
          </button>
        </div>
      ) : (
        <>
          {/* Header: Pet Name + Level */}
          <div className="flex shrink-0 items-center justify-between gap-2 pr-8">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold text-[var(--text)] @sm:text-base">
                {petName}
              </span>
              <span className="rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                {t.petLevel(level)}
              </span>
            </div>
            {speech ? (
              <span className="truncate rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                {speech}
              </span>
            ) : petState.sleeping ? (
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {t.petSleepingStatus}
              </span>
            ) : null}
          </div>

          {/* Interactive Pet Stage */}
          <button
            type="button"
            onClick={handlePet}
            title={t.petTapHint}
            className="my-auto flex flex-1 flex-col items-center justify-center transition active:scale-95"
          >
            {renderPetSvg('h-24 w-24 @sm:h-28 @sm:w-28 @md:h-32 @md:w-32')}
          </button>

          {/* Stats + Action Buttons */}
          <div className="shrink-0 space-y-2">
            {renderStatBars()}
            {renderActionButtons(true)}
          </div>
        </>
      )}

      {/* Full Pet Care & Switcher Modal (works identically from 1x1 or any size) */}
      <WidgetSettingsModal
        open={modalOpen}
        title={`${petName} · ${t.petLevel(level)}`}
        closeLabel={t.close}
        maxWidthClass="max-w-md"
        onClose={() => setModalOpen(false)}
      >
        {/* Interactive preview inside modal */}
        <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--surface-subtle)]/70 py-4">
          <button
            type="button"
            onClick={handlePet}
            title={t.petTapHint}
            className="transition active:scale-95"
          >
            {renderPetSvg('h-28 w-28')}
          </button>
          <p className="mt-1 text-xs font-semibold text-[var(--accent)]">
            {speech ?? (petState.sleeping ? t.petSleepingStatus : t.petTapHint)}
          </p>
        </div>

        {/* Stats */}
        {renderStatBars()}

        {/* Actions */}
        {renderActionButtons(true)}

        {/* Switch between Lana & Olaf */}
        <div className="space-y-2 border-t border-[var(--border)] pt-4">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {t.petChooseLabel}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['lana', 'Lana', t.petLanaDesc],
                ['olaf', 'Olaf', t.petOlafDesc],
              ] as const
            ).map(([id, name, desc]) => {
              const active = petState.pet === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectPet(id)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)]/60 hover:border-[var(--accent)]'
                  }`}
                >
                  {id === 'lana' ? (
                    <LanaIllustration
                      reaction="idle"
                      blinking={false}
                      className="h-14 w-14"
                    />
                  ) : (
                    <OlafIllustration
                      reaction="idle"
                      blinking={false}
                      className="h-14 w-14"
                    />
                  )}
                  <div>
                    <div className="text-xs font-bold text-[var(--text)]">
                      {name}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {desc}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </WidgetSettingsModal>
    </div>
  )
}

function StatPill({
  label,
  value,
  colorClass,
}: {
  label: string
  value: number
  colorClass: string
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px] font-semibold text-[var(--text-muted)]">
        <span className="truncate">{label}</span>
        <span className="tabular-nums">{value}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
