// App.jsx
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Home, ShoppingBag, User, ShieldCheck, Sparkles, Phone, Video } from 'lucide-react'
import { CartProvider, useCart } from './hooks/useCart'
import { useSettings } from './hooks/useSite'
import { auth } from './lib/auth'
import { money, BRAND, PHONE_NUMBERS } from './constants'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import WelcomeIntroModal from './components/WelcomeIntroModal'
import HomePage from './pages/Home'

const OffersPage = lazy(() => import('./pages/Offers'))
const BuffetsPage = lazy(() => import('./pages/Buffets'))
const CartPage = lazy(() => import('./pages/Cart'))
const CheckoutPage = lazy(() => import('./pages/Checkout'))
const OrderTrackingPage = lazy(() => import('./pages/OrderTracking'))
const MyOrdersPage = lazy(() => import('./pages/MyOrders'))
const BookingPage = lazy(() => import('./pages/Booking'))
const AdminPage = lazy(() => import('./pages/Admin'))

const WHATSAPP_MARKETING_PHONE = ''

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

function useIsAppOwner() {
  const [isOwner, setIsOwner] = useState(() => {
    try {
      return Boolean(auth.isAppOwner?.())
    } catch {
      return false
    }
  })

  useEffect(() => {
    const sync = () => {
      try {
        setIsOwner(Boolean(auth.isAppOwner?.()))
      } catch {
        setIsOwner(false)
      }
    }
    sync()
    const unsub = auth.onAuthChange?.(() => sync())
    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [])

  return isOwner
}

function RouteFallback() {
  return (
    <div className="min-h-[45dvh] flex items-center justify-center px-4 text-[12.5px] text-slate-500">
      جاري فتح الصفحة...
    </div>
  )
}

function ScrollReset({ scrollRef }) {
  const { pathname, hash } = useLocation()
  const prevPathRef = useRef(pathname)

  useEffect(() => {
    if (prevPathRef.current === pathname) return
    prevPathRef.current = pathname
    if (hash && hash.length > 1) return

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
    window.scrollTo(0, 0)
  }, [pathname, hash, scrollRef])

  return null
}

function SideNav({ isOwner }) {
  const { count, subtotal } = useCart()
  const { settings } = useSettings()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const links = [
    { to: '/', label: 'الرئيسية', icon: Home, end: true },
    { to: '/offers', label: 'العروض', icon: Sparkles },
    { to: '/buffets', label: 'الخدمات والباقات', icon: Sparkles },
    { to: '/cart', label: 'السلة', icon: ShoppingBag },
    { to: '/orders', label: 'حسابي', icon: User },
    { to: '/booking', label: 'الحجوزات', icon: Sparkles },
    ...(isOwner ? [{ to: '/admin', label: 'لوحة التحكم', icon: ShieldCheck }] : []),
  ]

  const rawAddr = String(BRAND.address || settings?.address || '').trim()
  const addressText = isStaleLegacyValue(rawAddr) ? '' : rawAddr

  const rawPhones = PHONE_NUMBERS?.length
    ? PHONE_NUMBERS
    : (Array.isArray(settings?.phones) ? settings.phones : [])
  const phonesList = rawPhones.filter((p) => !isStaleLegacyValue(p))

  const goVideos = () => {
    if (pathname === '/') {
      const el = document.getElementById('buffet-videos')
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
        return
      }
    }
    navigate('/buffets')
  }

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col gap-1 border-l border-slate-200 bg-white px-3 py-5 overflow-y-auto">
      <div className="px-2 mb-2">
        <div className="font-display gold-text text-lg leading-tight">
          {BRAND.name}
        </div>
        <div className="text-[10.5px] text-slate-500">
          {BRAND.tagline}
        </div>
      </div>

      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold transition-colors ${
              isActive
                ? 'bg-slate-900 text-white border border-slate-900'
                : 'text-slate-600 border border-transparent hover:text-slate-900 hover:bg-slate-100'
            }`
          }
        >
          <Icon size={16} />
          <span className="flex-1">{label}</span>
          {to === '/cart' && count > 0 && (
            <span className="rounded-full bg-slate-900 text-white px-1.5 text-[10px] font-extrabold">
              {count}
            </span>
          )}
        </NavLink>
      ))}

      <button
        type="button"
        onClick={goVideos}
        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-bold text-slate-600 border border-transparent hover:text-slate-900 hover:bg-slate-100 transition-colors text-right"
      >
        <Video size={16} />
        <span className="flex-1">معرض الفيديو</span>
      </button>

      {count > 0 && (
        <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11.5px] font-bold text-slate-800">
          إجمالي السلة: {money(subtotal)}
        </div>
      )}

      <div className="mt-auto pt-4 border-t border-slate-200">
        <div className="text-[10.5px] font-bold text-slate-500 mb-1.5">أرقام التواصل</div>
        <div className="space-y-1">
          {phonesList.map((p) => (
            <a
              key={p}
              href={`tel:${p}`}
              className="flex items-center gap-1.5 text-[11.5px] text-slate-600 hover:text-slate-900"
              dir="ltr"
            >
              <Phone size={11} /> {p}
            </a>
          ))}
        </div>
        {addressText && (
          <p className="text-[10px] text-slate-400 mt-3 leading-relaxed">
            {addressText}
          </p>
        )}
      </div>
    </aside>
  )
}

function SecretAdminTrigger() {
  const navigate = useNavigate()
  const tapsRef = useRef({ count: 0, timer: null })

  useEffect(() => {
    const handleClick = (e) => {
      const target = e.target
      if (!target || typeof target.closest !== 'function') return

      const el = target.closest('a[href="#/orders"], button')
      if (!el) return

      const href = el.getAttribute('href') || ''
      const hitAccount = href === '#/orders' || (el.textContent || '').includes('حسابي')
      if (!hitAccount) return

      const state = tapsRef.current
      state.count += 1
      if (state.timer) clearTimeout(state.timer)

      if (state.count >= 5) {
        state.count = 0
        navigate('/admin')
        return
      }

      state.timer = setTimeout(() => {
        state.count = 0
      }, 2000)
    }

    document.addEventListener('click', handleClick, { passive: true })
    return () => {
      document.removeEventListener('click', handleClick)
      if (tapsRef.current.timer) clearTimeout(tapsRef.current.timer)
    }
  }, [navigate])

  return null
}

function DocumentTitleSync() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'
    document.title = pathname.startsWith('/admin')
      ? `لوحة تحكم ${BRAND.name}`
      : BRAND.name
  }, [pathname])
  return null
}

function Shell() {
  const scrollRef = useRef(null)
  const navigate = useNavigate()
  const isOwner = useIsAppOwner()

  const handleStartMenu = () => {
    navigate('/')
  }

  const handleSelectCatering = () => {
    navigate('/buffets')
  }

  const handleContactMarketing = () => {
    if (!WHATSAPP_MARKETING_PHONE) return
    const text = encodeURIComponent(`السلام عليكم، أرغب بالاستفسار عن خدمات ${BRAND.name}.`)
    window.open(`https://wa.me/${WHATSAPP_MARKETING_PHONE}?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div
      id="app-shell"
      className="min-h-dvh flex flex-col bg-slate-50 text-slate-900"
    >
      <DocumentTitleSync />
      <SecretAdminTrigger />
      <WelcomeIntroModal
        onStartMenu={handleStartMenu}
        onSelectCatering={handleSelectCatering}
        onContactMarketing={handleContactMarketing}
      />
      <Header />
      <div className="flex-1 flex">
        <SideNav isOwner={isOwner} />
        <main
          ref={scrollRef}
          className="flex-1 min-w-0 touch-pan-y"
        >
          <ScrollReset scrollRef={scrollRef} />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/offers" element={<OffersPage />} />
              <Route path="/buffets" element={<BuffetsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order/:id" element={<OrderTrackingPage />} />
              <Route path="/orders" element={<MyOrdersPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </main>
      </div>
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <CartProvider>
        <Shell />
      </CartProvider>
    </HashRouter>
  )
}
