import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PhoneCall, ShoppingBag } from 'lucide-react'
import { BRAND, money, customLogo } from '../constants'
import LogoMark from './LogoMark'
import SmartImage from './SmartImage'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSite'
import ContactSheet from './ContactSheet'

function isStaleLegacyValue(val) {
  const clean = String(val || '').trim().toLowerCase()
  if (!clean) return false
  return (
    clean.includes('فخامة') ||
    clean.includes('فخامه') ||
    clean.includes('fakhama') ||
    clean.includes('alfakhamah') ||
    clean.includes('bay-alfakhamah')
  )
}

export default function Header() {
  const [contactOpen, setContactOpen] = useState(false)
  const [logoExhausted, setLogoExhausted] = useState(false)
  const { count, subtotal } = useCart()
  const { settings } = useSettings()
  const open = settings?.isOpen !== false

  const candidateLogo = String(BRAND.logo || customLogo(settings) || '').trim()
  const logoUrl = isStaleLegacyValue(candidateLogo) ? '' : candidateLogo

  useEffect(() => {
    setLogoExhausted(false)
  }, [logoUrl])

  const showCustomLogo = Boolean(logoUrl) && !logoExhausted

  const cleanSettings = useMemo(() => {
    const s = settings && typeof settings === 'object' ? settings : {}
    return {
      ...s,
      restaurantName: BRAND.name,
      brandName: BRAND.name,
      tagline: BRAND.tagline,
      logo: logoUrl,
      address: isStaleLegacyValue(s.address) ? BRAND.address : (s.address || BRAND.address),
    }
  }, [settings, logoUrl])

  return (
    <>
      <header className="shrink-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto w-full px-3 md:px-8">
          <div className="flex items-center gap-2.5 py-2.5">
            <Link to="/" className="flex items-center gap-2.5 min-w-0 flex-1 group">
              <div className="relative shrink-0">
                <div className="absolute inset-0 rounded-full bg-slate-900/10 blur-md transition-opacity group-hover:opacity-90" />
                {showCustomLogo ? (
                  <SmartImage
                    src={logoUrl}
                    alt={BRAND.name || 'شعار التطبيق'}
                    onAllFailed={() => setLogoExhausted(true)}
                    className="relative h-11 w-11 md:h-12 md:w-12 rounded-full object-cover ring-1 ring-slate-200"
                  />
                ) : (
                  <LogoMark className="relative h-11 w-11 md:h-12 md:w-12" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-display gold-text text-[17px] md:text-2xl leading-tight truncate">
                  {BRAND.name}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-[1px] text-[10px] font-bold ${
                    open
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-700'
                  }`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${open ? 'bg-emerald-600 pulse-dot' : 'bg-rose-600'}`} />
                    {open ? 'مفتوح الآن' : 'مغلق'}
                  </span>
                  {cleanSettings?.deliveryTime && (
                    <span className="hidden sm:inline text-[10px] text-slate-500 truncate">
                      توصيل {cleanSettings.deliveryTime}
                    </span>
                  )}
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="btn-ghost flex items-center justify-center h-10 w-10 shrink-0 active:scale-95 transition-transform"
              aria-label="أرقام التواصل"
            >
              <PhoneCall size={18} />
            </button>

            <Link
              to="/cart"
              className={`relative flex items-center gap-2 rounded-xl border px-3 h-10 shrink-0 text-slate-900 active:scale-95 transition-all ${
                count > 0
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : 'bg-slate-100 border-slate-300 hover:bg-slate-200/70'
              }`}
              aria-label="السلة"
            >
              <ShoppingBag size={18} />
              <span className="text-[12px] font-extrabold hidden md:inline">
                {count > 0 ? money(subtotal) : 'السلة'}
              </span>
              {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-5 min-w-5 px-1 rounded-full bg-slate-900 text-[11px] font-extrabold text-white ring-2 ring-white grid place-items-center shadow-sm">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <ContactSheet open={contactOpen} onClose={() => setContactOpen(false)} settings={cleanSettings} />
    </>
  )
}
