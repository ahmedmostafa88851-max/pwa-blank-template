import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SmartImage from './SmartImage'

const FALLBACK_BANNERS = [
  {
    id: 'fallback-offer-1',
    title: 'عرض مميز أول',
    subtitle: 'وصف مختصر لأحدث العروض أو الخدمات المتاحة',
    cta: 'استكشف الآن',
    type: 'buffet',
  },
  {
    id: 'fallback-offer-2',
    title: 'باقة متكاملة',
    subtitle: 'خيارات مرنة مصممة لتناسب احتياجاتك',
    cta: 'احجز الآن',
    type: 'royal',
  },
]

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function textScrim(b) {
  const raw = Number(b?.overlay)
  const overlay = Number.isFinite(raw) ? clamp(raw, 0, 85) : 55
  const a = overlay / 100
  return {
    overlay,
    style: {
      background: `linear-gradient(to left, rgba(255,255,255,${a.toFixed(2)}) 0%, rgba(255,255,255,${(a * 0.85).toFixed(2)}) 45%, rgba(255,255,255,${(a * 0.4).toFixed(2)}) 70%, rgba(255,255,255,0) 92%)`,
    },
  }
}

export default function PromoSlider({ banners }) {
  const slides = banners && banners.length ? banners : FALLBACK_BANNERS
  const [index, setIndex] = useState(0)
  const [brokenMap, setBrokenMap] = useState({})
  const navigate = useNavigate()
  const timer = useRef(null)

  useEffect(() => {
    if (index > slides.length - 1) setIndex(0)
  }, [slides.length, index])

  useEffect(() => {
    if (slides.length <= 1) return
    if (timer.current) clearInterval(timer.current)
    timer.current = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, 5500)
    return () => {
      if (timer.current) clearInterval(timer.current)
    }
  }, [slides.length, index])

  const go = useCallback(
    (dir) => {
      setIndex((i) => (i + dir + slides.length) % slides.length)
    },
    [slides.length],
  )

  const onCta = useCallback(
    (b) => {
      if (b.type === 'menu') {
        window.dispatchEvent(new CustomEvent('template-jump-cat', { detail: 'cat_1' }))
      } else {
        navigate(`/booking?type=${b.type || 'buffet'}`)
      }
    },
    [navigate],
  )

  const markImageBroken = useCallback((key) => {
    setBrokenMap((prev) => (prev[key] ? prev : { ...prev, [key]: true }))
  }, [])

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white h-[232px] md:h-[300px] shadow-xs">
      {slides.map((b, i) => {
        const slideKey = String(b?.id || i)
        const cleanImage = typeof b?.image === 'string' ? b.image.trim() : ''
        const showImage = Boolean(cleanImage) && !brokenMap[slideKey]
        const { style: scrimStyle } = textScrim(b)

        return (
          <div
            key={slideKey}
            className={`absolute inset-0 transition-opacity duration-500 ${
              i === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-white to-slate-50">
              {showImage && (
                <div
                  className="h-full w-full"
                  onError={() => markImageBroken(slideKey)}
                >
                  <SmartImage
                    src={cleanImage}
                    alt={b.title || ''}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              )}
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[82%]" style={scrimStyle} />

            <div className="relative h-full flex items-end justify-start p-3 md:p-5">
              <div className="max-w-[17rem] md:max-w-sm">
                <h3 className="font-display text-[18px] md:text-2xl gold-text leading-tight">
                  {b.title}
                </h3>
                <p className="text-[11.5px] md:text-[13px] text-slate-700 mt-1 mb-2.5 leading-snug">
                  {b.subtitle}
                </p>
                <button
                  type="button"
                  onClick={() => onCta(b)}
                  className="btn-gold px-3.5 py-1.5 text-[11.5px] md:text-[12.5px]"
                >
                  {b.cta || 'اطلب الآن'}
                </button>
              </div>
            </div>
          </div>
        )
      })}

      {slides.length > 1 && (
        <>
          <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
            <button
              type="button"
              onClick={() => go(-1)}
              className="h-8 w-8 grid place-items-center rounded-full bg-white/90 border border-slate-200 text-slate-800 shadow-2xs hover:bg-slate-100"
              aria-label="السابق"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="h-8 w-8 grid place-items-center rounded-full bg-white/90 border border-slate-200 text-slate-800 shadow-2xs hover:bg-slate-100"
              aria-label="التالي"
            >
              <ChevronLeft size={16} />
            </button>
          </div>

          <div className="absolute top-4 right-3 flex items-center gap-1.5 z-10" dir="ltr">
            {slides.map((_, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`شريحة ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? 'w-6 bg-slate-900' : 'w-1.5 bg-slate-400/70'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
