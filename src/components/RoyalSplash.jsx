import { useEffect, useMemo, useState } from 'react'
import { BRAND, customLogo } from '../constants'
import { useSettings } from '../hooks/useSite'

const STORAGE_KEY = 'template_splash_seen_v1'

const FALLBACK_CANDIDATES = []

export default function RoyalSplash({ onFinish }) {
  const { settings } = useSettings()
  const [visible, setVisible] = useState(false)
  const [closing, setClosing] = useState(false)
  const [candidateIndex, setCandidateIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)

  const candidates = useMemo(() => {
    const rawList = [
      typeof customLogo === 'function' ? customLogo(settings) : customLogo,
      settings?.logo,
      settings?.logoUrl,
      ...FALLBACK_CANDIDATES,
    ]
    const cleaned = rawList
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
    return Array.from(new Set(cleaned))
  }, [settings])

  useEffect(() => {
    setCandidateIndex(0)
    setLoaded(false)
  }, [candidates])

  const currentLogoSrc = candidates[candidateIndex] || ''

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(STORAGE_KEY)
      if (seen) {
        onFinish?.()
        return
      }
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // استمرار آمن لو sessionStorage غير متاح
    }

    setVisible(true)

    const fadeTimer = setTimeout(() => {
      setClosing(true)
    }, 1700)

    const endTimer = setTimeout(() => {
      setVisible(false)
      onFinish?.()
    }, 2150)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(endTimer)
    }
  }, [onFinish])

  const handleImageError = () => {
    setLoaded(false)
    setCandidateIndex((prev) => prev + 1)
  }

  const handleImageLoad = () => {
    setLoaded(true)
  }

  const handleSkip = () => {
    setClosing(true)
    setTimeout(() => {
      setVisible(false)
      onFinish?.()
    }, 200)
  }

  if (!visible) return null

  const displayName = settings?.restaurantName || settings?.brandName || BRAND.name

  return (
    <div
      role="dialog"
      aria-label={displayName}
      className={`fixed inset-0 z-[999] flex flex-col items-center justify-center bg-white px-6 text-center transition-opacity duration-400 ${
        closing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <style>{`
        @keyframes splashHeartbeat {
          0%, 100% {
            transform: scale(1);
            filter: drop-shadow(0 6px 18px rgba(15, 23, 42, 0.10));
          }
          18% {
            transform: scale(1.06);
            filter: drop-shadow(0 10px 24px rgba(15, 23, 42, 0.16));
          }
          32% {
            transform: scale(0.99);
            filter: drop-shadow(0 4px 14px rgba(15, 23, 42, 0.08));
          }
          48% {
            transform: scale(1.04);
            filter: drop-shadow(0 8px 20px rgba(15, 23, 42, 0.14));
          }
          68% {
            transform: scale(1);
            filter: drop-shadow(0 6px 18px rgba(15, 23, 42, 0.10));
          }
        }
        .royal-heartbeat {
          animation: splashHeartbeat 1.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          will-change: transform, filter;
        }
      `}</style>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-64 w-64 rounded-full bg-slate-100 blur-3xl"
      />

      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-5 left-5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95"
      >
        تخطي
      </button>

      <div className="relative flex flex-col items-center">
        <div className="royal-heartbeat relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border border-slate-200 bg-slate-50 p-1.5 overflow-hidden shadow-xs">
          {currentLogoSrc ? (
            <img
              src={currentLogoSrc}
              alt={displayName}
              loading="eager"
              decoding="sync"
              onLoad={handleImageLoad}
              onError={handleImageError}
              className={`h-full w-full rounded-full object-cover transition-opacity duration-200 ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : null}

          {!loaded && (
            <span className="font-display text-3xl font-black text-slate-900">
              {displayName?.slice(0, 1) || 'P'}
            </span>
          )}
        </div>

        <h1 className="font-display gold-text mt-5 text-2xl sm:text-3xl tracking-wide">
          {displayName}
        </h1>
      </div>
    </div>
  )
}
