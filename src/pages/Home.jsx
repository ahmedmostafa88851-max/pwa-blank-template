// Home.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  Bike, LayoutGrid, Layers, Sparkles, Flame, Info,
  ArrowUp, ChevronUp, Phone, MapPin, Briefcase, CreditCard, Search, X,
} from 'lucide-react'
import { BRAND, CATEGORIES, CATEGORY_IMAGES, IMAGE_CREDITS, customLogo } from '../constants'
import { useSettings, useMenu } from '../hooks/useSite'
import { auth } from '../lib/auth'
import PromoSlider from '../components/PromoSlider'
import VideoShowcase from '../components/VideoShowcase'
import ItemCard from '../components/ItemCard'
import LogoMark from '../components/LogoMark'
import SmartImage from '../components/SmartImage'
import RoyalSplash from '../components/RoyalSplash'

const ICONS = {
  grid: LayoutGrid, layers: Layers, flame: Flame, sparkles: Sparkles,
}

const HERO_FACADE_IMAGE = ''

const KHAYALA_BANNERS = [
  {
    id: 'khayala-buffet',
    title: 'البوفيهات المفتوحة — الخيالة',
    subtitle: 'بوفيه مفتوح متكامل للولائم والمناسبات في تبوك — أصل الضيافة وعنوان الكرم',
    cta: 'اطلب استفسارًا أو احجز الآن',
    type: 'buffet',
    image: '/app-images/ff81edd2-69c5-497a-b004-fe58cfd2f931/c0da7f47-c2d6-41e6-92a2-c89e23c5f606.jpg',
    overlay: 40,
    active: true,
    sort: 1,
  },
  {
    id: 'khayala-feasts',
    title: 'ذبائح وولائم الخيالة',
    subtitle: 'ولائم وذبائح مختارة بعناية للمناسبات والعزائم مع رز مندي وكبسة وإيدامات طازجة',
    cta: 'احجز وليمتك الآن',
    type: 'royal',
    image: '/app-images/ff81edd2-69c5-497a-b004-fe58cfd2f931/85195da0-109e-4264-81b4-a01ec4b153d1.jpg',
    overlay: 42,
    active: true,
    sort: 2,
  },
  {
    id: 'khayala-grills',
    title: 'مشويات ومندي الخيالة',
    subtitle: 'أطباق طازجة ومشويات شهية يومياً من 11:00 ص إلى 02:00 ص في تبوك',
    cta: 'تصفح المنيو واطلب',
    type: 'menu',
    image: '/app-images/ff81edd2-69c5-497a-b004-fe58cfd2f931/cf30dab1-c4ed-4d2b-81b2-a267abfab251.jpg',
    overlay: 38,
    active: true,
    sort: 3,
  },
]

function normalizeAssetPath(val) {
  if (!val || typeof val !== 'string') return ''
  return val.trim()
}

function isLegacyAsset(val) {
  if (!val || typeof val !== 'string') return false
  const lower = val.toLowerCase()
  return lower.includes('الفخامة') || lower.includes('فخامة') || lower.includes('fakhama')
}

export default function Home() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const { menu, loading } = useMenu()
  const open = settings?.isOpen !== false

  const [isOwner, setIsOwner] = useState(() => {
    try { return Boolean(auth.isAppOwner?.()) } catch { return false }
  })

  useEffect(() => {
    const refreshOwner = () => {
      try { setIsOwner(Boolean(auth.isAppOwner?.())) } catch { setIsOwner(false) }
    }
    refreshOwner()
    const unsub = auth.onAuthChange?.(() => refreshOwner())
    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [])

  const [query, setQuery] = useState('')
  const cleanQuery = query.trim().toLowerCase()

  const rawCover = normalizeAssetPath(settings?.coverImage)
  const heroImageSrc = (!isLegacyAsset(rawCover) ? rawCover : '') || HERO_FACADE_IMAGE
  const logoUrl = normalizeAssetPath(BRAND.logo || customLogo(settings) || settings?.logo)

  const [active, setActive] = useState(CATEGORIES[0]?.key || '')
  const barRef = useRef(null)
  const rootRef = useRef(null)
  const stickyRef = useRef(null)
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    let rafId = null
    const onScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        const y = window.scrollY || document.documentElement.scrollTop || 0
        const next = y > 320
        setShowTop((prev) => (prev === next ? prev : next))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const scrollToCat = useCallback((key) => {
    const run = () => {
      const el = document.getElementById(`cat-${key}`)
      if (!el) return
      setActive(key)
      const barH = (stickyRef.current?.getBoundingClientRect().height || 56) + 12
      const rect = el.getBoundingClientRect()
      const currentY = window.scrollY || document.documentElement.scrollTop || 0
      const targetY = Math.max(0, Math.round(currentY + rect.top - barH))
      window.scrollTo({ top: targetY, behavior: 'auto' })
    }
    if (cleanQuery) {
      setQuery('')
      setTimeout(run, 40)
      return
    }
    run()
  }, [cleanQuery])

  const scrollToPrevCat = useCallback((currentKey) => {
    const idx = CATEGORIES.findIndex((c) => c.key === currentKey)
    if (idx > 0) {
      scrollToCat(CATEGORIES[idx - 1].key)
    } else {
      scrollToTop()
    }
  }, [scrollToCat, scrollToTop])

  useEffect(() => {
    const onJump = (e) => { if (e?.detail) scrollToCat(e.detail) }
    window.addEventListener('template-jump-cat', onJump)
    return () => window.removeEventListener('template-jump-cat', onJump)
  }, [scrollToCat])

  const groupedCategories = useMemo(() => {
    const list = Array.isArray(menu) ? menu : []
    return CATEGORIES.map((c) => ({
      ...c,
      items: list.filter((m) => {
        if (m.category !== c.key) return false
        if (!cleanQuery) return true
        const name = String(m?.name || '').toLowerCase()
        const desc = String(m?.desc || '').toLowerCase()
        const badge = String(m?.badge || '').toLowerCase()
        return name.includes(cleanQuery) || desc.includes(cleanQuery) || badge.includes(cleanQuery)
      }),
    }))
  }, [menu, cleanQuery])

  const searchResultsCount = useMemo(() => {
    if (!cleanQuery) return null
    return groupedCategories.reduce((sum, c) => sum + c.items.length, 0)
  }, [groupedCategories, cleanQuery])

  const catImage = useCallback((key, idx = 0) => {
    const custom = settings?.categoryImages?.[key]
    if (custom && !isLegacyAsset(custom)) return custom
    const list = CATEGORY_IMAGES[key] || []
    if (list.length) return list[idx % list.length]
    return CATEGORIES.find((c) => c.key === key)?.image || ''
  }, [settings?.categoryImages])

  const displayName = BRAND.name
  const displayTagline = BRAND.tagline
  const displayAddress = BRAND.address || settings?.address || ''
  const displayHours = BRAND.workingHours || settings?.workHours || ''
  const phones = Array.isArray(settings?.phones) && settings.phones.length ? settings.phones.filter(Boolean) : []
  const whatsappList = Array.isArray(settings?.whatsapp) && settings.whatsapp.length ? settings.whatsapp.filter(Boolean) : []
  const firstCatKey = CATEGORIES[0]?.key

  return (
    <div
      ref={rootRef}
      style={{ overflowAnchor: 'none', overscrollBehaviorY: 'auto' }}
      className="max-w-6xl mx-auto w-full px-3 md:px-8 pt-2 md:pt-4 pb-32 md:pb-12"
    >
      {/* الشاشة الافتتاحية */}
      <RoyalSplash />

      {/* البطاقة الرئيسية */}
      <section className="relative isolate overflow-hidden rounded-3xl border border-slate-200 bg-white rise shadow-sm">
        {heroImageSrc && (
          <>
            <div
              aria-hidden="true"
              className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-20"
              style={{
                backgroundImage: `url(${heroImageSrc})`,
                backgroundSize: 'cover',
                backgroundPosition: settings?.coverPosition || 'center',
              }}
            />
            <img
              src={heroImageSrc}
              alt={displayName}
              loading="eager"
              decoding="sync"
              className="sr-only"
            />
          </>
        )}

        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.88) 0%, rgba(248,250,252,0.96) 100%)',
          }}
        />

        <div className="relative z-[2] flex items-center justify-start px-3 pt-2.5 md:px-6 md:pt-4">
          <button
            type="button"
            onClick={() => navigate('/booking?type=buffet')}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-900 px-3 py-1 text-[10.5px] sm:text-[11px] font-extrabold text-white shadow-sm active:scale-95"
          >
            <Sparkles size={12} />
            حجز باقة
          </button>
        </div>

        <div className="relative z-[2] pt-6 sm:pt-8 md:pt-10 px-3 pb-4 md:px-8 md:pb-6">
          <div className="mx-auto w-full max-w-xl rounded-3xl px-3 pt-0.5 pb-1.5 md:px-6 md:pb-3">
            <div className="flex flex-col items-center text-center">
              {logoUrl ? (
                <SmartImage
                  src={logoUrl}
                  alt={displayName}
                  className="h-16 w-16 sm:h-18 sm:w-18 md:h-24 md:w-24 rounded-full object-cover ring-2 ring-slate-200 shadow-sm"
                />
              ) : (
                <LogoMark className="h-16 w-16 sm:h-18 sm:w-18 md:h-24 md:w-24" />
              )}

              <h1 className="font-display gold-text text-[24px] sm:text-[27px] md:text-5xl mt-1.5 leading-tight">
                {displayName}
              </h1>
              <p className="text-[11px] sm:text-[12px] md:text-sm text-slate-600 mt-0.5">
                {displayTagline}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                  open
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-700'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-emerald-600 pulse-dot' : 'bg-rose-600'}`} />
                  {open ? 'متاح الآن' : 'مغلق حاليًا'}
                </span>
                {settings?.deliveryTime && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10.5px] text-slate-600">
                    <Bike size={12} /> {settings.deliveryTime}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10.5px] text-slate-600">
                  <CreditCard size={12} /> خيارات دفع مرنة
                </span>
              </div>

              {!open && (
                <p className="mt-2 text-[12px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1">
                  {settings?.closedMessage}
                </p>
              )}

              <div className="flex items-center gap-2 mt-3 w-full max-w-sm">
                <button
                  type="button"
                  onClick={() => firstCatKey && scrollToCat(firstCatKey)}
                  className="btn-gold flex-1 py-2.5 text-[13px] sm:text-[13.5px] active:scale-[0.98]"
                >
                  استعراض الأقسام
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/buffets')}
                  className="btn-ghost flex-1 py-2.5 text-[13px] sm:text-[13.5px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.98]"
                >
                  <Sparkles size={14} /> الباقات والخدمات
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* سلايدر العروض */}
      <div className="mt-2.5 md:mt-4">
        <PromoSlider banners={KHAYALA_BANNERS} />
      </div>

      {/* شريط الأقسام */}
      <div
        ref={stickyRef}
        style={{ overflowAnchor: 'none' }}
        className="sticky top-0 z-30 mt-3 md:mt-5 border-y border-slate-200 bg-white/95 backdrop-blur-md shadow-xs"
      >
        <div className="relative">
          <div
            ref={barRef}
            style={{ overscrollBehaviorX: 'contain', touchAction: 'pan-x pan-y' }}
            className="flex gap-2 overflow-x-auto no-scrollbar px-3 md:px-6 py-2.5"
          >
            {CATEGORIES.map((c) => {
              const Icon = ICONS[c.icon] || LayoutGrid
              const isActive = !cleanQuery && active === c.key
              return (
                <button
                  key={c.key}
                  type="button"
                  data-cat={c.key}
                  onClick={() => scrollToCat(c.key)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`shrink-0 inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-bold whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <Icon size={14} strokeWidth={2.5} />
                  {c.name}
                </button>
              )
            })}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-white to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-white to-transparent" />
        </div>
        <div className="h-[1px] w-full gold-line opacity-80" />
      </div>

      {/* بحث سريع */}
      <div className="mt-4 flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute top-1/2 -translate-y-1/2 right-3 text-slate-400 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن عنصر أو خدمة..."
            className="field pr-9 pl-9 py-2 text-[12.5px]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="مسح البحث"
              className="absolute top-1/2 -translate-y-1/2 left-2.5 h-6 w-6 grid place-items-center rounded-full text-slate-400 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          )}
        </div>
        {cleanQuery && (
          <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700">
            {searchResultsCount} نتيجة
          </span>
        )}
      </div>

      {loading && !menu.length && (
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      )}

      {cleanQuery && searchResultsCount === 0 && (
        <div className="panel p-6 mt-6 text-center">
          <p className="text-[13.5px] font-bold text-slate-700">لا توجد عناصر مطابقة لبحثك «{query.trim()}»</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="btn-ghost px-4 py-2 mt-3 text-[12px] font-bold"
          >
            عرض جميع الأقسام
          </button>
        </div>
      )}

      {/* الأقسام */}
      {groupedCategories.map((c, idxCat) => {
        const items = c.items
        if (!items.length) return null
        const Icon = ICONS[c.icon] || LayoutGrid
        const prevCat = idxCat > 0 ? CATEGORIES[idxCat - 1] : null
        return (
          <section
            key={c.key}
            id={`cat-${c.key}`}
            style={{ overflowAnchor: 'none' }}
            className="mt-10 md:mt-14 scroll-mt-[72px]"
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="h-9 w-9 grid place-items-center rounded-xl bg-slate-100 border border-slate-200 text-slate-800">
                <Icon size={17} />
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="font-display text-xl md:text-2xl gold-text leading-tight">{c.name}</h2>
                {c.hint && <p className="text-[11px] text-slate-500">{c.hint}</p>}
              </div>
              {prevCat && (
                <button
                  type="button"
                  onClick={() => scrollToPrevCat(c.key)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 whitespace-nowrap active:scale-95"
                >
                  <ChevronUp size={13} />
                  {prevCat.name}
                </button>
              )}
            </div>
            {c.note && (
              <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2">
                <Info size={16} className="text-amber-700 mt-[3px] shrink-0" strokeWidth={2.5} />
                <span className="text-[13px] md:text-[14.5px] font-extrabold text-amber-900 leading-relaxed">
                  {c.note}
                </span>
              </div>
            )}
            <div className="mb-4 flex items-center gap-2.5">
              <span className="h-px flex-1 gold-line opacity-80" />
              <span className="h-1.5 w-1.5 rotate-45 bg-slate-400" />
              <span className="h-px flex-1 gold-line opacity-80" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {items.map((item, idx) => (
                <ItemCard key={item.id} item={item} image={item.image || catImage(c.key, idx)} />
              ))}
            </div>
          </section>
        )
      })}

      {/* مقاطع الفيديو */}
      <VideoShowcase />

      {/* الزر السريع للعودة للأعلى */}
      {showTop && typeof document !== 'undefined' && createPortal(
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="العودة إلى الأعلى"
          className="fixed left-4 md:left-6 bottom-24 md:bottom-8 z-50 grid h-12 w-12 place-items-center rounded-full border border-slate-200 bg-white text-slate-900 shadow-lg active:scale-95 hover:bg-slate-50"
        >
          <ArrowUp size={20} strokeWidth={2.5} />
        </button>,
        document.body,
      )}

      {/* تذييل */}
      <footer className="mt-14 md:mt-20">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="h-px flex-1 gold-line opacity-80" />
          <span className="h-1.5 w-1.5 rotate-45 bg-slate-400" />
          <span className="h-px flex-1 gold-line opacity-80" />
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white px-4 py-6 md:px-8 md:py-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            <div>
              <div className="font-display gold-text text-xl md:text-2xl mb-2">{displayName}</div>
              <p className="text-[11.5px] text-slate-500 mb-3">{displayTagline}</p>
              <div className="space-y-2 text-[12px] text-slate-700">
                {displayAddress && (
                  <div className="flex items-start gap-2">
                    <MapPin size={14} className="text-slate-500 shrink-0 mt-0.5" />
                    <span>{displayAddress}</span>
                  </div>
                )}
                {displayHours && (
                  <div className="flex items-start gap-2">
                    <Briefcase size={14} className="text-slate-500 shrink-0 mt-0.5" />
                    <span>{displayHours}</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="text-[12.5px] font-extrabold text-slate-900 mb-2.5">التواصل السريع</div>
              <div className="space-y-2 text-[12px]">
                {phones.map((p, idx) => (
                  <a
                    key={`${p}-${idx}`}
                    href={`tel:${String(p).replace(/[^\d+]/g, '')}`}
                    className="flex items-center gap-2 text-slate-700 hover:text-slate-900 font-bold"
                    dir="ltr"
                  >
                    <Phone size={13} className="text-slate-500 shrink-0" />
                    <span>{p}</span>
                  </a>
                ))}
                {whatsappList.map((w, idx) => (
                  <a
                    key={`${w}-${idx}`}
                    href={`https://wa.me/${String(w).replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-slate-700 hover:text-slate-900 font-bold"
                    dir="ltr"
                  >
                    <Phone size={13} className="text-emerald-600 shrink-0" />
                    <span>واتساب: {w}</span>
                  </a>
                ))}
                {!phones.length && !whatsappList.length && (
                  <p className="text-slate-500 text-[11.5px]">يمكنك تخصيص أرقام التواصل من الإعدادات.</p>
                )}
              </div>
            </div>

            <div>
              <div className="text-[12.5px] font-extrabold text-slate-900 mb-2.5">روابط سريعة</div>
              <div className="flex flex-wrap gap-2 text-[12px]">
                <button
                  type="button"
                  onClick={() => navigate('/offers')}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  العروض
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/buffets')}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  الباقات والخدمات
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/orders')}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  طلباتي
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/booking')}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  حجز باقة
                </button>
                {isOwner && (
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="rounded-full border border-slate-300 bg-slate-900 px-3 py-1.5 font-bold text-white hover:bg-slate-800"
                  >
                    لوحة التحكم
                  </button>
                )}
              </div>
              {IMAGE_CREDITS && (
                <p className="text-[10.5px] text-slate-400 mt-4 leading-relaxed">{IMAGE_CREDITS}</p>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>© {new Date().getFullYear()} {displayName}. جميع الحقوق محفوظة.</span>
            <span>تطبيق «{displayName}» — تبوك</span>
          </div>
        </div>
      </footer>
    </div>
  )
      }
