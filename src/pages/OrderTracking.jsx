import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'
import { MessageCircle, MapPin, Check, Loader2, XCircle, Phone, Copy, Truck, UserCheck } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { share } from '../lib/share'
import {
  STATUS_STEPS, statusMeta, money, formatDate, ORDER_TYPE_LABEL, PAYMENT_LABEL, buildOrderMessage,
} from '../constants'
import { useSettings } from '../hooks/useSite'

const LOCAL_ORDERS_KEY = 'template_local_orders_v1'
const DELIVERY_SUPABASE_URL = 'https://hgvdfxwryrgiltjeojiw.supabase.co'
const DELIVERY_SUPABASE_KEY = 'sb_publishable_22uvtFKPYNze_6kRmn-ilg_CL5FlJt8'

const deliverySupabase = createClient(DELIVERY_SUPABASE_URL, DELIVERY_SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

const COURIER_TABLE_CANDIDATES = ['couriers', 'drivers', 'team', 'staff', 'members', 'employees']
const COURIER_APP_DATA_KEYS = ['couriers', 'drivers', 'team', 'staff', 'members', 'employees']

function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function toIntlPhone(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  if (!d) return ''
  if (d.startsWith('966')) return d
  if (d.startsWith('0')) return `966${d.slice(1)}`
  if (d.length === 9) return `966${d}`
  return d
}

function normalizeText(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
}

function extractPhoneFromRecord(rec) {
  if (!rec || typeof rec !== 'object') return ''
  const direct =
    rec.courier_phone ||
    rec.courierPhone ||
    rec.driver_phone ||
    rec.driverPhone ||
    rec.courier_mobile ||
    rec.courierMobile ||
    rec.driver_mobile ||
    rec.driverMobile ||
    rec.phone_courier ||
    rec.phone ||
    rec.mobile ||
    rec.tel ||
    rec.whatsapp ||
    ''
  return String(direct || '').trim()
}

function extractNameFromRecord(rec) {
  if (!rec || typeof rec !== 'object') return ''
  const direct =
    rec.courier_name ||
    rec.courierName ||
    rec.driver_name ||
    rec.driverName ||
    rec.name ||
    rec.full_name ||
    rec.fullName ||
    rec.display_name ||
    rec.displayName ||
    rec.username ||
    ''
  return String(direct || '').trim()
}

function findCourierPhoneInList(list, courierName, courierId) {
  if (!Array.isArray(list) || !list.length) return ''
  const targetNameNorm = normalizeText(courierName)
  const targetIdStr = courierId != null ? String(courierId).trim() : ''

  for (const row of list) {
    if (!row || typeof row !== 'object') continue
    const phone = extractPhoneFromRecord(row)
    if (!phone) continue

    const rowId = String(row.id ?? row.courier_id ?? row.driver_id ?? row.uid ?? '').trim()
    if (targetIdStr && rowId && rowId === targetIdStr) {
      return phone
    }

    if (targetNameNorm) {
      const rowNameNorm = normalizeText(extractNameFromRecord(row))
      if (rowNameNorm && (rowNameNorm === targetNameNorm || rowNameNorm.includes(targetNameNorm) || targetNameNorm.includes(rowNameNorm))) {
        return phone
      }
    }
  }
  return ''
}

function isPickupOrder(order) {
  const rawType = normalizeText(
    order?.orderType || order?.type || order?.deliveryType || '',
  )

  return (
    rawType.includes('pickup') ||
    rawType.includes('takeaway') ||
    rawType.includes('self') ||
    rawType.includes('استلام')
  )
}

function isDriverStep(stepLabel) {
  const s = normalizeText(stepLabel)
  return (
    s.includes('مندوب') ||
    s.includes('توصيل') ||
    s.includes('driver') ||
    s.includes('courier') ||
    s.includes('delivery')
  )
}

function getStepEmoji(stepLabel) {
  const s = normalizeText(stepLabel)
  if (s.includes('جديد')) return '🆕'
  if (s.includes('مقبول')) return '✅'
  if (s.includes('تحضير')) return '⚙️'
  if (s.includes('مندوب') || s.includes('توصيل')) return '🚚'
  if (s.includes('مكتمل')) return '🎉'
  return '📌'
}

function mapDeliveryStatusToArabic(rawStatus) {
  const s = normalizeText(rawStatus)
  if (!s) return ''
  if (s === 'delivered' || s.includes('مكتمل') || s.includes('تم التسليم')) return 'مكتمل'
  if (
    s === 'picked' ||
    s === 'picked_up' ||
    s === 'on_the_way' ||
    s === 'out_for_delivery' ||
    s === 'with_courier' ||
    s.includes('مع المندوب') ||
    s.includes('في الطريق')
  ) {
    return 'مع المندوب'
  }
  if (s === 'preparing' || s === 'accepted' || s.includes('تحضير') || s.includes('مقبول')) {
    return 'قيد التحضير'
  }
  if (s === 'assigned' || s.includes('جديد')) return 'جديد'
  if (s === 'cancelled' || s === 'canceled' || s.includes('ملغي')) return 'ملغي'
  return String(rawStatus).trim()
}

function getDeliveryStageIndex(mainStatus, deliveryStatus) {
  const mainMapped = mapDeliveryStatusToArabic(mainStatus)
  const mainNorm = normalizeText(mainStatus)

  if (mainMapped === 'مكتمل' || mainNorm === 'delivered' || mainNorm.includes('مكتمل')) return 2
  if (
    mainMapped === 'مع المندوب' ||
    mainNorm.includes('مندوب') ||
    mainNorm.includes('طريق') ||
    ['picked', 'picked_up', 'on_the_way', 'out_for_delivery', 'with_courier'].includes(mainNorm)
  ) {
    return 1
  }

  const delMapped = mapDeliveryStatusToArabic(deliveryStatus)
  const delNorm = normalizeText(deliveryStatus)
  if (delMapped === 'مكتمل' || delNorm === 'delivered') return 2
  if (
    delMapped === 'مع المندوب' ||
    ['picked', 'picked_up', 'on_the_way', 'out_for_delivery', 'with_courier'].includes(delNorm)
  ) {
    return 1
  }
  if (
    mainMapped === 'قيد التحضير' ||
    mainMapped === 'مقبول' ||
    delMapped === 'قيد التحضير' ||
    delMapped === 'مقبول' ||
    ['preparing', 'accepted', 'assigned'].includes(delNorm)
  ) {
    return 0
  }
  return -1
}

function matchesOrderId(row, targetId) {
  if (!row || !targetId) return false
  const cleanTarget = String(targetId).trim()
  const cleanDigits = cleanTarget.replace(/^#?(?:BF|TM)-?/i, '').trim()
  const candidates = [
    row.id,
    row.orderNo,
    row.orderNumber,
    row.order_no,
    row.order_number,
    row.order_id,
    row.code,
    String(row.code || '').replace(/^#?(?:BF|TM)-?/i, ''),
  ]
    .filter((v) => v !== undefined && v !== null && String(v).trim() !== '')
    .map((v) => String(v).trim())

  return candidates.includes(cleanTarget) || (cleanDigits && candidates.includes(cleanDigits))
}

export default function OrderTracking() {
  const { id } = useParams()
  const { settings } = useSettings()
  const { data, loading, refetch } = useLiveShared('orders', { limit: 200 })
  const [deliveryRow, setDeliveryRow] = useState(null)
  const [courierDirectory, setCourierDirectory] = useState([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let alive = true

    const fetchCourierDirectory = async () => {
      const collected = []

      for (const tbl of COURIER_TABLE_CANDIDATES) {
        try {
          const { data: rows, error } = await deliverySupabase.from(tbl).select('*').limit(150)
          if (!error && Array.isArray(rows) && rows.length) {
            collected.push(...rows)
          }
        } catch {
          // تجاهل جدول غير موجود
        }
      }

      try {
        const { data: appRows, error } = await deliverySupabase
          .from('app_data')
          .select('key, data')
          .in('key', COURIER_APP_DATA_KEYS)

        if (!error && Array.isArray(appRows)) {
          for (const item of appRows) {
            const payload = item?.data
            if (Array.isArray(payload)) {
              collected.push(...payload)
            } else if (Array.isArray(payload?.rows)) {
              collected.push(...payload.rows)
            } else if (payload && typeof payload === 'object') {
              collected.push(...Object.values(payload))
            }
          }
        }
      } catch {
        // تجاهل خطأ app_data
      }

      if (alive && collected.length) {
        setCourierDirectory(collected)
      }
    }

    fetchCourierDirectory()
    const dirTimer = setInterval(fetchCourierDirectory, 15000)

    return () => {
      alive = false
      clearInterval(dirTimer)
    }
  }, [])

  useEffect(() => {
    if (!id) return undefined
    let alive = true
    const cleanId = String(id).trim()
    const cleanDigits = cleanId.replace(/^#?(?:BF|TM)-?/i, '').trim()

    const fetchDeliveryOrder = async () => {
      try {
        const { data: rows } = await deliverySupabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(150)

        if (!alive || !Array.isArray(rows)) return
        const found = rows.find(
          (r) => matchesOrderId(r, cleanId) || (cleanDigits && matchesOrderId(r, cleanDigits)),
        )
        if (found) {
          setDeliveryRow(found)
        }
      } catch {
        // تجاهل خطأ الشبكة المؤقت
      }
    }

    fetchDeliveryOrder()
    const pollTimer = setInterval(() => {
      fetchDeliveryOrder()
      if (typeof refetch === 'function') refetch()
    }, 6000)

    const channel = deliverySupabase
      .channel(`order-tracking-${cleanId}-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          const candidate = payload?.new || payload?.old
          if (!candidate) return
          if (matchesOrderId(candidate, cleanId) || (cleanDigits && matchesOrderId(candidate, cleanDigits))) {
            if (alive) {
              if (payload.eventType === 'DELETE') setDeliveryRow(null)
              else setDeliveryRow((prev) => ({ ...(prev || {}), ...candidate }))
            }
          }
        },
      )
      .subscribe()

    return () => {
      alive = false
      clearInterval(pollTimer)
      try {
        deliverySupabase.removeChannel(channel)
      } catch {
        // تجاهل
      }
    }
  }, [id, refetch])

  const localOrder = useMemo(() => {
    const list = readLocalOrders()
    return list.find((o) => matchesOrderId(o, id)) || null
  }, [id])

  const remoteOrder = useMemo(() => {
    const list = Array.isArray(data) ? data : []
    return list.find((o) => matchesOrderId
