import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReceiptText, ChevronLeft, Loader2, AlertCircle, User, Phone, MapPin, Check, Edit3, Trash2 } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { BRAND, statusMeta, money, formatDate, ORDER_TYPE_LABEL } from '../constants'

const LOCAL_ORDERS_KEY = 'template_local_orders_v1'
const CLEARED_ORDERS_KEY = 'khayala_orders_cleared_v1'
const CUSTOMER_PROFILE_KEY = 'template_customer_profile_v1'
// حد زمني لاستبعاد الطلبات التجريبية/القديمة السابقة لتاريخ 13/12/2026
const LEGACY_CUTOFF_TS = Date.parse('2026-12-13T00:00:00+03:00')

function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

function readCustomerProfile() {
  try {
    const raw = localStorage.getItem(CUSTOMER_PROFILE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && typeof parsed === 'object') {
      return {
        name: String(parsed.name || ''),
        phone: String(parsed.phone || ''),
        district: String(parsed.district || ''),
        street: String(parsed.street || ''),
      }
    }
  } catch {
    // تجاهل خطأ التخزين المحلي
  }
  return { name: '', phone: '', district: '', street: '' }
}

function writeCustomerProfile(profile) {
  try {
    localStorage.setItem(CUSTOMER_PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // تجاهل خطأ مساحة التخزين
  }
}

function orderKey(o) {
  return String(o?.id || o?.orderNo || o?.orderNumber || '')
}

function orderTimestamp(o) {
  const t = o?.createdAt ? Date.parse(o.createdAt) : NaN
  return Number.isFinite(t) ? t : 0
}

export default function MyOrders() {
  const { data, loading, error } = useLiveShared('orders', { order: '-createdAt', limit: 100 })
  const [localVersion, setLocalVersion] = useState(0)
  const [clearedAt, setClearedAt] = useState(() => {
    try {
      const v = Number(localStorage.getItem(CLEARED_ORDERS_KEY) || 0)
      return Number.isFinite(v) ? v : 0
    } catch {
      return 0
    }
  })

  useEffect(() => {
    try {
      localStorage.removeItem(LOCAL_ORDERS_KEY)
      setLocalVersion((v) => v + 1)
    } catch {
      // تجاهل خطأ التخزين المحلي
    }
  }, [])

  const [profile, setProfile] = useState(() => readCustomerProfile())
  const [editingProfile, setEditingProfile] = useState(() => {
    const saved = readCustomerProfile()
    return !(saved.name || saved.phone)
  })
  const [profileSavedToast, setProfileSavedToast] = useState(false)

  useEffect(() => {
    const onStorage = (e) => {
      if (!e || !e.key || e.key === LOCAL_ORDERS_KEY || e.key === CLEARED_ORDERS_KEY) {
        setLocalVersion((v) => v + 1)
        try {
          setClearedAt(Number(localStorage.getItem(CLEARED_ORDERS_KEY) || 0))
        } catch {
          // تجاهل
        }
      }
      if (!e || !e.key || e.key === CUSTOMER_PROFILE_KEY) {
        setProfile(readCustomerProfile())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const handleClearOrders = () => {
    const now = Date.now()
    try {
      localStorage.removeItem(LOCAL_ORDERS_KEY)
      localStorage.setItem(CLEARED_ORDERS_KEY, String(now))
    } catch {
      // تجاهل خطأ التخزين المحلي
    }
    setClearedAt(now)
    setLocalVersion((v) => v + 1)
  }

  const orders = useMemo(() => {
    void localVersion
    const remoteList = Array.isArray(data) ? data.filter(Boolean) : []
    const localList = readLocalOrders()
    const effectiveCutoff = Math.max(LEGACY_CUTOFF_TS, clearedAt || 0)

    const merged = new Map()

    for (const loc of localList) {
      const k = orderKey(loc)
      if (!k) continue
      merged.set(k, loc)
    }

    for (const rem of remoteList) {
      const k = orderKey(rem)
      if (!k) continue
      const existing = merged.get(k)
      merged.set(k, existing ? { ...existing, ...rem } : rem)
    }

    return Array.from(merged.values())
      .filter((o) => {
        const ts = orderTimestamp(o)
        return ts > 0 && ts >= effectiveCutoff
      })
      .sort((a, b) => orderTimestamp(b) - orderTimestamp(a))
  }, [data, localVersion, clearedAt])

  const handleSaveProfile = (e) => {
    e.preventDefault()
    const cleanProfile = {
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      district: profile.district.trim(),
      street: profile.street.trim(),
    }
    setProfile(cleanProfile)
    writeCustomerProfile(cleanProfile)
    setEditingProfile(false)
    setProfileSavedToast(true)
    setTimeout(() => setProfileSavedToast(false), 2000)
  }

  const handleFillFromLastOrder = () => {
    const latest = orders[0]
    if (!latest) return
    const next = {
      name: latest.customer?.name || latest.customerName || profile.name,
      phone: latest.customer?.phone || latest.customerPhone || profile.phone,
      district: latest.address?.district || latest.district || latest.neighborhood || profile.district,
      street: latest.address?.street || latest.street || latest.addressLine || profile.street,
    }
    setProfile(next)
  }

  const hasSavedProfile = Boolean(profile.name || profile.phone || profile.district || profile.street)

  return (
    <div className="max-w-2xl mx-auto w-full px-3 md:px-6 pt-4 pb-28 md:pb-12">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h1 className="font-display gold-text text-2xl">حسابي وطلباتي</h1>
          <p className="text-[11px] text-slate-500">{BRAND.name}</p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-slate-800">
          {orders.length} طلب
        </span>
      </div>

      {/* قسم بيانات حسابي السريع */}
      <div className="panel p-3.5 mb-4">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-slate-900">
            <User size={15} /> بيانات حسابي السريع
          </div>
          {!editingProfile && hasSavedProfile && (
            <button
              type="button"
              onClick={() => setEditingProfile(true)}
              className="inline-flex items-center gap-1 text-[11.5px] font-bold text-slate-600 hover:text-slate-900"
            >
              <Edit3 size={12} /> تعديل البيانات
            </button>
          )}
        </div>

        {profileSavedToast && (
          <div className="mb-2.5 rounded-lg border border-emerald-500/30 bg-emerald-50 px-2.5 py-1.5 text-[11.5px] font-bold text-emerald-700 flex items-center gap-1.5">
            <Check size={13} strokeWidth={3} /> تم حفظ بياناتك بنجاح لتسهيل طلباتك القادمة
          </div>
        )}

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">الاسم</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  placeholder="الاسم الكامل"
                  className="field"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">رقم الجوال</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="05xxxxxxxx"
                  className="field text-right"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">الحي</label>
                <input
                  type="text"
                  value={profile.district}
                  onChange={(e) => setProfile((p) => ({ ...p, district: e.target.value }))}
                  placeholder="اسم الحي"
                  className="field"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">الشارع / وصف الموقع</label>
                <input
                  type="text"
                  value={profile.street}
                  onChange={(e) => setProfile((p) => ({ ...p, street: e.target.value }))}
                  placeholder="اسم الشارع أو علامة مميزة"
                  className="field"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button type="submit" className="btn-gold px-4 py-2 text-[12.5px] flex items-center gap-1.5">
                <Check size={14} /> حفظ البيانات
              </button>
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={handleFillFromLastOrder}
                  className="btn-ghost px-3 py-2 text-[11.5px] font-bold"
                >
                  تعبئة من آخر طلب
                </button>
              )}
              {hasSavedProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setProfile(readCustomerProfile())
                    setEditingProfile(false)
                  }}
                  className="text-[11.5px] text-slate-500 hover:text-slate-900 px-2 py-1"
                >
                  إلغاء
                </button>
              )}
            </div>
          </form>
        ) : (
          <div className="space-y-1.5 text-[12.5px]">
            {profile.name && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">الاسم</span>
                <span className="font-bold text-slate-900">{profile.name}</span>
              </div>
            )}
            {profile.phone && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">الجوال</span>
                <span className="font-bold text-slate-900 inline-flex items-center gap-1" dir="ltr">
                  <Phone size={11} /> {profile.phone}
                </span>
              </div>
            )}
            {(profile.district || profile.street) && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 shrink-0 inline-flex items-center gap-1">
                  <MapPin size={11} className="text-slate-500" /> العنوان
                </span>
                <span className="text-slate-800 text-left truncate">
                  {[profile.district, profile.street].filter(Boolean).join(' — ')}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* عنوان سجل الطلبات */}
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[13px] font-bold text-slate-600">سجل طلباتك</h2>
        {orders.length > 0 && (
          <button
            type="button"
            onClick={handleClearOrders}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-700"
          >
            <Trash2 size={12} /> مسح السجل
          </button>
        )}
      </div>

      {loading && !orders.length && (
        <div className="pt-12 text-center text-slate-500">
          <Loader2 className="animate-spin mx-auto" size={24} />
          <p className="mt-2 text-[12.5px]">جاري تحميل طلباتك...</p>
        </div>
      )}

      {!loading && error && !orders.length && (
        <div className="panel p-4 mt-3 flex items-center gap-2.5 border-rose-200 bg-rose-50 text-rose-700 text-[12.5px] font-medium">
          <AlertCircle size={18} className="text-rose-600 shrink-0" />
          <span>تعذر تحميل سجل الطلبات حاليًا، حاول التحديث بعد قليل.</span>
        </div>
      )}

      {!loading && !error && !orders.length && (
        <div className="panel p-6 text-center mt-2">
          <ReceiptText className="mx-auto text-slate-500" size={34} />
          <h2 className="font-display gold-text text-xl mt-3">لا توجد طلبات بعد</h2>
          <p className="text-[12.5px] text-slate-500 mt-1.5">
            ابدأ بإرسال طلبك الأول وستظهر طلباتك هنا مع حالة كل طلب.
          </p>
          <Link to="/" className="btn-gold inline-flex px-5 py-2.5 mt-4 text-[13px]">
            استعراض العناصر
          </Link>
        </div>
      )}

      <div className="space-y-2">
        {orders.map((o) => {
          const meta = statusMeta(o.status)
          const orderNo = o.orderNo || o.orderNumber || o.id
          const targetId = o.id || o.orderNo || o.orderNumber
          const itemsCount = Array.isArray(o.items)
            ? o.items.reduce((sum, it) => sum + (Number(it?.qty) || 1), 0)
            : (Number(o.itemsCount) || 0)
          const totalVal = Number(o.total ?? o.totalAmount) || 0

          return (
            <Link
              key={targetId}
              to={`/order/${targetId}`}
              className="panel p-3 flex items-center gap-3 hover:border-slate-400 transition-colors"
            >
              <div className="h-11 w-11 shrink-0 grid place-items-center rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-display text-[15px]">
                {orderNo}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[1px] text-[10px] font-bold ${meta.chip}`}>
                    <span className={`h-1 w-1 rounded-full ${meta.dot}`} /> {meta.label}
                  </span>
                  {o.createdAt && (
                    <span className="text-[10.5px] text-slate-400">{formatDate(o.createdAt)}</span>
                  )}
                </div>
                <div className="text-[12px] text-slate-600 mt-0.5 truncate">
                  {ORDER_TYPE_LABEL[o.orderType] || o.orderType || 'طلب'} • {itemsCount} عنصر
                </div>
              </div>
              <div className="text-left shrink-0 flex items-center gap-1">
                <div className="text-[13px] font-extrabold text-slate-900">
                  {totalVal > 0 ? money(totalVal) : 'عند التأكيد'}
                </div>
                <ChevronLeft size={15} className="text-slate-400" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
      }
