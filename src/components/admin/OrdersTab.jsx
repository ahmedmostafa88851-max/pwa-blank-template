// OrdersTab.jsx
import { useMemo, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Phone, MessageCircle, MapPin, ChevronDown, RefreshCw, Loader2, Inbox, Archive } from 'lucide-react'
import { useLiveShared } from '../../lib/useLive'
import { db } from '../../lib/db'
import { share } from '../../lib/share'
import MapView from '../MapView'
import {
  STATUSES, statusMeta, money, formatDate, ORDER_TYPE_LABEL, PAYMENT_LABEL, buildOrderMessage,
} from '../../constants'

const DELIVERY_SUPABASE_URL = 'https://hgvdfxwryrgiltjeojiw.supabase.co'
const DELIVERY_SUPABASE_KEY = 'sb_publishable_22uvtFKPYNze_6kRmn-ilg_CL5FlJt8'

// عتبة بداية عرض طلبات الخيالة الجديدة (تقدر تغيّر التاريخ ده لأي وقت تحبه)
const NEW_ERA_TIMESTAMP = Date.parse('2026-12-01T00:00:00Z')

const deliverySupabase = createClient(DELIVERY_SUPABASE_URL, DELIVERY_SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

function mapArabicStatusToDelivery(status) {
  const s = String(status || '').trim()
  const lower = s.toLowerCase()
  if (s.includes('مكتمل') || lower === 'delivered') return 'delivered'
  if (s.includes('مندوب') || s.includes('توصيل') || s.includes('طريق') || lower === 'picked' || lower === 'on_the_way') {
    return 'picked'
  }
  if (s.includes('تحضير') || s.includes('تجهيز') || lower === 'preparing') return 'preparing'
  if (s.includes('مقبول') || lower === 'accepted') return 'accepted'
  if (s.includes('ملغي') || lower === 'cancelled' || lower === 'canceled') return 'cancelled'
  return 'assigned'
}

async function syncDeliveryOrderStatus(orderObj, status) {
  const candidates = [
    orderObj?.id,
    orderObj?.orderNo,
    orderObj?.orderNumber,
    orderObj?.code,
  ]
    .filter((v) => v !== undefined && v !== null && String(v).trim() !== '')
    .map((v) => String(v).trim())

  if (!candidates.length) return

  const cleanDigitsList = candidates.map((c) => c.replace(/^#?BF-?/i, '').trim()).filter(Boolean)
  const allKeys = new Set([...candidates, ...cleanDigitsList])
  const deliveryStatus = mapArabicStatusToDelivery(status)

  try {
    const { data: rows } = await deliverySupabase
      .from('orders')
      .select('id, code, order_no, order_number, status')
      .limit(150)

    if (!Array.isArray(rows) || !rows.length) return

    const matchedRows = rows.filter((r) => {
      const rKeys = [
        r.id,
        r.code,
        r.order_no,
        r.order_number,
        String(r.code || '').replace(/^#?BF-?/i, '').trim(),
      ]
        .filter((v) => v !== undefined && v !== null && String(v).trim() !== '')
        .map((v) => String(v).trim())

      return rKeys.some((k) => allKeys.has(k))
    })

    for (const row of matchedRows) {
      await deliverySupabase
        .from('orders')
        .update({ status: deliveryStatus })
        .eq('id', row.id)
    }
  } catch {
    // تجاهل خطأ المزامنة الفرعية إذا لم يكن الطلب منقولاً لقاعدة التوصيل بعد
  }
}

function normalizeOrder(raw) {
  if (!raw || typeof raw !== 'object') return null
  const inner = raw.data && typeof raw.data === 'object' ? raw.data : {}
  return {
    ...inner,
    ...raw,
    id: raw.id ?? inner.id,
    orderNo: raw.orderNo ?? inner.orderNo,
    orderNumber: raw.orderNumber ?? inner.orderNumber,
    status: raw.status ?? inner.status ?? 'جديد',
    createdAt: raw.createdAt ?? inner.createdAt,
  }
}

function orderKey(o) {
  return String(o?.id || o?.orderNo || o?.orderNumber || '')
}

function orderTimestamp(o) {
  const t = o?.createdAt ? Date.parse(o.createdAt) : NaN
  return Number.isFinite(t) ? t : 0
}

function isLegacyOrder(o) {
  const ts = orderTimestamp(o)
  if (!ts) return true
  return ts < NEW_ERA_TIMESTAMP
}

function toIntl(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  if (d.startsWith('966')) return d
  if (d.startsWith('0')) return `966${d.slice(1)}`
  if (d.length === 9) return `966${d}`
  return d
}

function isPickupOrder(order) {
  const rawType = String(
    order?.orderType || order?.type || order?.deliveryType || '',
  )
    .trim()
    .toLowerCase()

  return (
    rawType.includes('pickup') ||
    rawType.includes('takeaway') ||
    rawType.includes('self') ||
    rawType.includes('استلام')
  )
}

function isDriverStatus(step) {
  const key = String(step?.key || '').trim().toLowerCase()
  const label = String(step?.label || '').trim().toLowerCase()
  return (
    key.includes('مندوب') ||
    key.includes('توصيل') ||
    key.includes('driver') ||
    key.includes('courier') ||
    key.includes('delivery') ||
    label.includes('مندوب') ||
    label.includes('توصيل') ||
    label.includes('driver') ||
    label.includes('courier') ||
    label.includes('delivery')
  )
}

function getReadableBadgeClass(status) {
  const s = String(status || '').trim()
  if (s.includes('مكتمل') || s.includes('تسليم')) {
    return 'border-emerald-300 bg-emerald-50 text-emerald-900'
  }
  if (s.includes('مندوب') || s.includes('توصيل') || s.includes('طريق')) {
    return 'border-sky-300 bg-sky-50 text-sky-900'
  }
  if (s.includes('تحضير') || s.includes('تجهيز')) {
    return 'border-amber-300 bg-amber-50 text-amber-900'
  }
  if (s.includes('ملغي') || s.includes('إلغاء') || s.includes('الغاء')) {
    return 'border-rose-300 bg-rose-50 text-rose-900'
  }
  return 'border-slate-300 bg-slate-100 text-slate-900'
}

function buildCustomerStatusMessage(orderObj, settings) {
  const raw = String(orderObj?.status || '').trim()
  const lower = raw.toLowerCase()
  const customerName = orderObj?.customer?.name || orderObj?.customerName || 'عميلنا العزيز'
  const orderNumber = orderObj?.orderNo || orderObj?.orderNumber || orderObj?.id || ''
  const isPickup = isPickupOrder(orderObj)
  const brandTitle = settings?.name || 'مطاعم ومطابخ الخيالة'

  if (raw.includes('تحضير') || raw.includes('تجهيز') || lower.includes('prepar')) {
    return `مرحبًا ${customerName}، طلبك رقم ${orderNumber} قيد التحضير الآن في ${brandTitle}.`
  }

  if (
    raw.includes('مندوب') ||
    raw.includes('توصيل') ||
    raw.includes('طريق') ||
    lower.includes('driver') ||
    lower.includes('delivery') ||
    lower.includes('way')
  ) {
    return `مرحبًا ${customerName}، طلبك رقم ${orderNumber} خرج الآن مع المندوب في طريقه إليك.`
  }

  if (
    raw.includes('مكتمل') ||
    raw.includes('تسليم') ||
    raw.includes('تم') ||
    lower.includes('complet') ||
    lower.includes('deliver') ||
    lower.includes('done')
  ) {
    if (isPickup) {
      return `مرحبًا ${customerName}، تم تجهيز طلبك رقم ${orderNumber} في ${brandTitle} وهو جاهز الآن، يمكنك التفضل باستلامه في أي وقت، ونسعد بخدمتك دائماً.`
    }
    return `مرحبًا ${customerName}، تم تسليم طلبك رقم ${orderNumber} بنجاح، نسعد بخدمتك دائماً في ${brandTitle}.`
  }

  if (raw.includes('ملغي') || raw.includes('إلغاء') || raw.includes('الغاء') || lower.includes('cancel')) {
    return `مرحبًا ${customerName}، نعتذر منك؛ تم إلغاء الطلب رقم ${orderNumber} في ${brandTitle}.`
  }

  const lead =
    raw.includes('مقبول') || raw.includes('قبول') || lower.includes('accept')
      ? `مرحبًا ${customerName}، تم قبول طلبك رقم ${orderNumber} من ${brandTitle}، وهذه تفاصيل طلبك:`
      : `مرحبًا ${customerName}، تم استلام طلبك رقم ${orderNumber} في ${brandTitle}، وهذه تفاصيل طلبك:`

  return `${lead}\n\n${buildOrderMessage(orderObj, settings)}`
}

export default function OrdersTab({ settings }) {
  const { data, loading, refetch } = useLiveShared('orders', { order: '-createdAt', limit: 100 })
  const [statusOverrides, setStatusOverrides] = useState({})
  const [filter, setFilter] = useState('الكل')
  const [showArchive, setShowArchive] = useState(false)
  const [expanded, setExpanded] = useState({})
  const [busyId, setBusyId] = useState('')
  const [err, setErr] = useState('')

  const allOrders = useMemo(() => {
    const remoteList = Array.isArray(data) ? data.map(normalizeOrder).filter(Boolean) : []
    const merged = new Map()

    for (const rem of remoteList) {
      const k = orderKey(rem)
      if (!k) continue
      merged.set(k, rem)
    }

    return Array.from(merged.values())
      .map((o) => {
        const k = orderKey(o)
        const ov =
          statusOverrides[k] ??
          (o.id != null ? statusOverrides[String(o.id)] : undefined) ??
          (o.orderNo != null ? statusOverrides[String(o.orderNo)] : undefined) ??
          (o.orderNumber != null ? statusOverrides[String(o.orderNumber)] : undefined)
        return ov ? { ...o, status: ov } : o
      })
      .sort((a, b) => orderTimestamp(b) - orderTimestamp(a))
  }, [data, statusOverrides])

  const visiblePool = useMemo(() => {
    if (showArchive) return allOrders
    return allOrders.filter((o) => !isLegacyOrder(o))
  }, [allOrders, showArchive])

  const orders = useMemo(() => {
    return filter === 'الكل' ? visiblePool : visiblePool.filter((o) => o.status === filter)
  }, [visiblePool, filter])

  const counts = useMemo(() => {
    return visiblePool.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1
      return acc
    }, {})
  }, [visiblePool])

  const changeStatus = async (orderObj, status) => {
    const rowKey = orderKey(orderObj)
    const targetId = orderObj?.id ?? orderObj?.orderNo ?? orderObj?.orderNumber
    if (!targetId) return

    setBusyId(rowKey)
    setErr('')

    setStatusOverrides((prev) => ({
      ...prev,
      ...(rowKey ? { [rowKey]: status } : {}),
      ...(orderObj?.id != null ? { [String(orderObj.id)]: status } : {}),
      ...(orderObj?.orderNo != null ? { [String(orderObj.orderNo)]: status } : {}),
      ...(orderObj?.orderNumber != null ? { [String(orderObj.orderNumber)]: status } : {}),
    }))

    try {
      await db.updateShared('orders', String(targetId), { status })
      await syncDeliveryOrderStatus(orderObj, status)
      if (typeof refetch === 'function') {
        await refetch()
      }
    } catch (e) {
      setErr(
        e?.message
          ? `تم تحديث الحالة محليًا، لكن تعذر تثبيتها على السيرفر: ${e.message}`
          : 'تم تحديث الحالة محليًا، لكن تعذر تثبيتها على السيرفر.',
      )
    } finally {
      setBusyId('')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
        <div className="text-[13px] font-extrabold text-slate-900">
          الطلبات المباشرة {showArchive ? '(شاملة الأرشيف القديم)' : '(طلبات الخيالة الجديدة)'}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
              showArchive
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:text-slate-900'
            }`}
          >
            <Archive size={12} />
            {showArchive ? 'إخفاء القديم' : 'الأرشيف القديم'}
          </button>
          <button
            type="button"
            onClick={() => typeof refetch === 'function' && refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:text-slate-900"
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
            تحديث لحظي
          </button>
        </div>
      </div>

      {err && (
        <div className="mb-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[12px] font-bold text-amber-900">
          {err}
        </div>
      )}

      {/* شريط مراحل التسليم والفلاتر */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2">
        {['الكل', ...STATUSES.map((s) => s.key)].map((k) => {
          const isSelected = filter === k
          return (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-extrabold whitespace-nowrap transition-colors ${
                isSelected
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {k}{k !== 'الكل' && counts[k] ? ` (${counts[k]})` : ''}
            </button>
          )
        })}
      </div>

      {!loading && !orders.length && (
        <div className="panel p-8 text-center mt-1 bg-white border border-slate-200">
          <Inbox className="mx-auto text-slate-500" size={30} />
          <p className="text-[12.5px] font-bold text-slate-600 mt-2">
            لا توجد طلبات في هذه الحالة الآن.
          </p>
        </div>
      )}

      <div className="space-y-2 mt-1">
        {orders.map((o) => {
          const rowKey = orderKey(o)
          const meta = statusMeta(o.status)
          const isOpen = !!expanded[rowKey]
          const orderStatusButtons = isPickupOrder(o)
            ? STATUSES.filter((s) => !isDriverStatus(s))
            : STATUSES

          return (
            <div key={rowKey} className="panel overflow-hidden bg-white border border-slate-200">
              <button
                type="button"
                onClick={() => setExpanded((p) => ({ ...p, [rowKey]: !p[rowKey] }))}
                className="w-full p-3 flex items-center gap-2.5 text-right"
              >
                <span className="h-10 w-10 shrink-0 grid place-items-center rounded-xl bg-slate-900 text-white font-display text-[14px]">
                  {o.orderNo || o.orderNumber || o.id}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[10.5px] font-extrabold ${getReadableBadgeClass(o.status)}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot || 'bg-slate-700'}`} />
                      {meta.label || o.status}
                    </span>
                    <span className="text-[11.5px] text-slate-900 font-extrabold truncate">{o.customer?.name || o.customerName}</span>
                    <span className="text-[10.5px] text-slate-500">{formatDate(o.createdAt)}</span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 truncate font-semibold">
                    {ORDER_TYPE_LABEL[o.orderType]} • {(o.items || []).length} صنف • {PAYMENT_LABEL[o.payment]}
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <div className="text-[13px] font-extrabold text-slate-900">{money(o.total ?? o.totalAmount)}</div>
                  <ChevronDown size={15} className={`text-slate-500 mr-auto transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {isOpen && (
                <div className="px-3 pb-3 border-t border-slate-200 pt-2.5 space-y-2.5">
                  <div className="space-y-1">
                    {(o.items || []).map((it, i) => (
                      <div key={i} className="flex justify-between gap-2 text-[12px] text-slate-800">
                        <div className="min-w-0">
                          <span className="font-extrabold text-slate-900">{it.name}</span>
                          {it.optionLabel && <span className="text-slate-600"> — {it.optionLabel}</span>}
                          <span className="text-slate-600"> × {it.qty}</span>
                          {it.notes && <div className="text-[10.5px] text-slate-500">{it.notes}</div>}
                        </div>
                        <span className="font-extrabold text-slate-900 shrink-0">{it.price > 0 ? money(it.price * it.qty) : '—'}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[11.5px] text-slate-600 space-y-0.5 border-t border-slate-200 pt-2">
                    <div>الاسم: <span className="text-slate-900 font-bold">{o.customer?.name || o.customerName}</span></div>
                    <div dir="ltr" className="text-right">الجوال: <span className="text-slate-900 font-bold">{o.customer?.phone || o.customerPhone}</span></div>
                    {o.address && <div>العنوان: <span className="text-slate-900 font-bold">{o.address.district} — {o.address.street}</span></div>}
                    {o.notes && <div>ملاحظات: <span className="text-slate-900 font-bold">{o.notes}</span></div>}
                    {o.discount > 0 && <div>خصم: <span className="text-emerald-700 font-bold">-{money(o.discount)}</span> {o.couponCode}</div>}
                    <div>التوصيل: <span className="text-slate-900 font-bold">{money(o.deliveryFee || 0)}</span></div>
                  </div>

                  <div className="flex gap-1.5">
                    <a href={`tel:${o.customer?.phone || o.customerPhone}`} className="btn-ghost flex-1 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5 text-slate-800">
                      <Phone size={13} /> اتصال
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        share.whatsapp(
                          toIntl(o.customer?.phone || o.customerPhone),
                          buildCustomerStatusMessage(o, settings),
                        )
                      }
                      className="btn-ghost flex-1 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5 text-slate-800"
                    >
                      <MessageCircle size={13} /> واتساب
                    </button>
                    {o.location?.link && (
                      <a href={o.location.link} target="_blank" rel="noreferrer" className="btn-ghost flex-1 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5 text-slate-800">
                        <MapPin size={13} /> الموقع
                      </a>
                    )}
                  </div>

                  {o.location?.lat && (
                    <div className="rounded-xl overflow-hidden border border-slate-200">
                      <MapView
                        center={[o.location.lat, o.location.lng]}
                        zoom={15}
                        markers={[{ lat: o.location.lat, lng: o.location.lng, label: 'العميل', popup: o.address?.district || '' }]}
                        className="h-40 w-full"
                      />
                    </div>
                  )}

                  <div>
                    <div className="text-[11px] font-extrabold text-slate-700 mb-1.5">تحديث مرحلة التسليم</div>
                    <div className="flex flex-wrap gap-1.5">
                      {orderStatusButtons.map((s) => {
                        const isCurrent = o.status === s.key
                        return (
                          <button
                            key={s.key}
                            type="button"
                            disabled={isCurrent || busyId === rowKey}
                            onClick={() => changeStatus(o, s.key)}
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-extrabold transition-colors disabled:opacity-50 ${
                              isCurrent
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            {s.label}
                          </button>
                        )
                      })}
                      {busyId === rowKey && <Loader2 size={14} className="animate-spin text-slate-800 self-center" />}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
