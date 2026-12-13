import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Lock, ShieldCheck, ArrowRight, LogOut, LayoutGrid, Inbox,
  ClipboardList, Settings, Tag, PieChart, Image as ImageIcon, Video, RefreshCw,
} from 'lucide-react'
import OrdersTab from '../components/admin/OrdersTab'
import BookingsTab from '../components/admin/BookingsTab'
import MenuTab from '../components/admin/MenuTab'
import SettingsTab from '../components/admin/SettingsTab'
import OffersTab from '../components/admin/OffersTab'
import SummaryTab from '../components/admin/SummaryTab'
import ImagesTab from '../components/admin/ImagesTab'
import VideosTab from '../components/admin/VideosTab'
import { useSettings } from '../hooks/useSite'
import { useCart } from '../hooks/useCart'
import { BRAND } from '../constants'

const ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || '12345'
const SESSION_KEY = 'khayala_admin_unlocked_v1'
const LEGACY_SESSION_KEY = 'template_admin_unlocked_v1'

const TABS = [
  { key: 'orders', label: 'الطلبات', icon: Inbox },
  { key: 'bookings', label: 'الاستفسارات', icon: ClipboardList },
  { key: 'menu', label: 'العناصر', icon: LayoutGrid },
  { key: 'images', label: 'الصور', icon: ImageIcon },
  { key: 'videos', label: 'الفيديوهات', icon: Video },
  { key: 'settings', label: 'الإعدادات', icon: Settings },
  { key: 'offers', label: 'العروض والخصومات', icon: Tag },
  { key: 'summary', label: 'الملخص اليومي', icon: PieChart },
]

function isLegacyBrandValue(val) {
  const clean = String(val || '').trim().toLowerCase()
  if (!clean) return false
  return clean.includes('فخامة') || clean.includes('فخامه') || clean.includes('fakhama') || clean.includes('alfakhamah')
}

function sanitizeSettingsForKhayala(rawSettings) {
  const s = rawSettings && typeof rawSettings === 'object' ? rawSettings : {}
  const next = { ...s }
  if (!next.restaurantName || isLegacyBrandValue(next.restaurantName)) {
    next.restaurantName = BRAND.name
  }
  if (!next.brandName || isLegacyBrandValue(next.brandName)) {
    next.brandName = BRAND.shortName
  }
  if (!next.siteName || isLegacyBrandValue(next.siteName)) {
    next.siteName = BRAND.name
  }
  if (next.logo && isLegacyBrandValue(next.logo)) {
    next.logo = BRAND.logo || ''
  }
  return next
}

function Gate({ onUnlock }) {
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')

  const submit = (e) => {
    e?.preventDefault?.()
    const clean = String(code || '').trim()
    if (!clean) {
      setErr('الرجاء إدخال كلمة المرور')
      return
    }
    if (clean === ADMIN_PASSCODE) {
      setErr('')
      onUnlock()
    } else {
      setErr('كلمة المرور غير صحيحة')
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto px-4 pt-14 pb-28">
      <div className="panel p-6 text-center">
        <div className="mx-auto h-14 w-14 grid place-items-center rounded-full bg-slate-100 border border-slate-200 text-slate-900">
          <Lock size={24} />
        </div>
        <h1 className="font-display gold-text text-2xl mt-3">لوحة تحكم {BRAND.shortName}</h1>
        <p className="text-[12px] text-slate-600 mt-1.5 leading-relaxed">
          أدخل كلمة المرور الخاصة بإدارة {BRAND.name} للوصول إلى الطلبات والعناصر والإعدادات.
        </p>

        <form onSubmit={submit} className="mt-4 space-y-2">
          <input
            className="field text-center tracking-[0.2em] font-extrabold w-full"
            type="password"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              if (err) setErr('')
            }}
            placeholder="•••••"
            autoFocus
          />
          {err && <p className="text-[11.5px] font-medium text-rose-600">{err}</p>}
          <button type="submit" className="btn-gold w-full py-3 text-[14px] flex items-center justify-center gap-2">
            <ShieldCheck size={16} /> دخول
          </button>
        </form>

        <Link to="/" className="inline-flex items-center gap-1 text-[12px] text-slate-600 mt-4 hover:text-slate-900">
          <ArrowRight size={13} /> الرجوع إلى الرئيسية
        </Link>
      </div>
    </div>
  )
}

export default function Admin() {
  const { settings } = useSettings()
  const cleanSettings = useMemo(() => sanitizeSettingsForKhayala(settings), [settings])
  useCart()
  const [unlocked, setUnlocked] = useState(() => {
    try {
      sessionStorage.removeItem(LEGACY_SESSION_KEY)
      return sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {
      return false
    }
  })
  const [tab, setTab] = useState('orders')
  const [refreshKey, setRefreshKey] = useState(0)

  const unlock = () => {
    try { sessionStorage.setItem(SESSION_KEY, '1') } catch { /* ignore */ }
    setUnlocked(true)
  }

  const lock = () => {
    try { sessionStorage.removeItem(SESSION_KEY) } catch { /* ignore */ }
    setUnlocked(false)
  }

  if (!unlocked) return <Gate onUnlock={unlock} />

  return (
    <div key={refreshKey} className="block w-full max-w-6xl mx-auto px-3 md:px-6 pt-4 pb-28 md:pb-12">
      <div className="flex items-center justify-between gap-2 mb-3 w-full">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-9 w-9 shrink-0 grid place-items-center rounded-xl bg-slate-100 border border-slate-200 text-slate-900">
            <ShieldCheck size={18} />
          </span>
          <div className="min-w-0">
            <h1 className="font-display gold-text text-xl leading-tight truncate">لوحة تحكم {BRAND.name}</h1>
            <p className="text-[10.5px] text-slate-600 truncate">إدارة الطلبات والعناصر والإعدادات • {BRAND.shortName}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setRefreshKey((k) => k + 1)}
            className="btn-ghost px-2.5 py-1.5 text-[11.5px] font-bold inline-flex items-center gap-1 text-slate-700 hover:text-slate-900"
            title="تحديث عرض التبويب"
          >
            <RefreshCw size={13} /> تحديث
          </button>
          <button
            type="button"
            onClick={lock}
            className="btn-ghost px-3 py-1.5 text-[11.5px] font-bold inline-flex items-center gap-1.5 text-slate-700 hover:text-rose-700"
          >
            <LogOut size={13} /> قفل اللوحة
          </button>
        </div>
      </div>

      {/* شريط التبويبات بعرض كامل ومستقل */}
      <div className="w-full overflow-x-auto no-scrollbar pb-3 mb-2">
        <div className="flex items-center gap-1.5 w-max min-w-full md:flex-wrap md:w-full">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-bold whitespace-nowrap transition-colors ${
                tab === key
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <Icon size={13} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* منطقة محتوى التبويب بعرض كامل */}
      <div className="w-full">
        {tab === 'orders' && <OrdersTab settings={cleanSettings} />}
        {tab === 'bookings' && <BookingsTab />}
        {tab === 'menu' && <MenuTab />}
        {tab === 'images' && <ImagesTab />}
        {tab === 'videos' && <VideosTab />}
        {tab === 'settings' && <SettingsTab />}
        {tab === 'offers' && <OffersTab />}
        {tab === 'summary' && <SummaryTab />}
      </div>
    </div>
  )
}
