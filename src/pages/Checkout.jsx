import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'
import {
  Bike, Store, MapPin, Navigation, Loader2, Wallet, CreditCard, Check, UserCheck, X, AlertTriangle,
} from 'lucide-react'
import { db } from '../lib/db'
import { auth } from '../lib/auth'
import { maps } from '../lib/maps'
import MapView from '../components/MapView'
import CheckoutStepper from '../components/CheckoutStepper'
import { money, PAYMENT_LABEL, orderItemsSummary } from '../constants'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSite'

const LOCAL_ORDERS_KEY = 'template_local_orders_v1'
const CUSTOMER_PROFILE_KEY = 'template_customer_profile_v1'
const DELIVERY_SUPABASE_URL = 'https://hgvdfxwryrgiltjeojiw.supabase.co'
const DELIVERY_SUPABASE_KEY = 'sb_publishable_22uvtFKPYNze_6kRmn-ilg_CL5FlJt8'

const deliverySupabase = createClient(DELIVERY_SUPABASE_URL, DELIVERY_SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
})

function newId() {
  return `ord_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function normalizePhone(raw) {
  let d = String(raw || '').replace(/[^\d]/g, '')
  if (d.startsWith('966')) d = `0${d.slice(3)}`
  return d
}

function readLocalOrders() {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list.filter(Boolean) : []
  } catch {
    return []
  }
}

function readSavedCustomerProfile() {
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
    // تجاهل أخطاء التخزين المحلي
  }
  return { name: '', phone: '', district: '', street: '' }
}

function writeSavedCustomerProfile(profile) {
  try {
    localStorage.setItem(CUSTOMER_PROFILE_KEY, JSON.stringify(profile))
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
}

function getInitialCustomerDefaults() {
  const saved = readSavedCustomerProfile()
  const latestOrder = readLocalOrders()[0] || null
  let authUser = null
  try {
    authUser = auth.getCurrentUser()
  } catch {
    authUser = null
  }

  return {
    name:
      saved.name ||
      latestOrder?.customer?.name ||
      latestOrder?.customerName ||
      authUser?.displayName ||
      '',
    phone:
      saved.phone ||
      latestOrder?.customer?.phone ||
      latestOrder?.customerPhone ||
      '',
    district:
      saved.district ||
      latestOrder?.address?.district ||
      latestOrder?.district ||
      latestOrder?.neighborhood ||
      '',
    street:
      saved.street ||
      latestOrder?.address?.street ||
      latestOrder?.street ||
      latestOrder?.addressLine ||
      '',
  }
}

function saveLocalOrder(orderRecord) {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY)
    const list = raw ? JSON.parse(raw) : []
    const safeList = Array.isArray(list) ? list : []
    const filtered = safeList.filter((o) => o && o.id !== orderRecord.id)
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify([orderRecord, ...filtered].slice(0, 50)))
  } catch {
    // تجاهل أخطاء التخزين المحلي إن وجدت
  }
}

function mapPaymentToDelivery(payment) {
  if (payment === 'card' || payment === 'network') return 'network'
  if (payment === 'transfer') return 'transfer'
  return 'cash'
}

async function syncOrderToDeliveryTable(orderPayload, id) {
  const areaText =
    orderPayload.orderType === 'delivery'
      ? [
          orderPayload.district,
          orderPayload.street,
          orderPayload.location?.link ? `(${orderPayload.location.link})` : '',
        ]
          .filter(Boolean)
          .join(' — ')
      : 'استلام من الفرع'

  const baseRow = {
    id,
    code: `#TM-${orderPayload.orderNo}`,
    customer: orderPayload.customerName,
    phone: orderPayload.customerPhone,
    area: areaText,
    payment: mapPaymentToDelivery(orderPayload.payment),
    amount: Number(orderPayload.total) || 0,
    items: orderPayload.itemsSummary || '',
    status: 'assigned',
    test: false,
    created_at: orderPayload.createdAt,
  }

  let currentRow = { ...baseRow }
  for (let attempt = 0; attempt < 6; attempt++) {
    const { error } = await deliverySupabase.from('orders').insert(currentRow)
    if (!error) return true

    const msg = `${error.message || ''} ${error.details || ''}`
    const missingMatch =
      msg.match(/Could not find the '([^']+)' column/i) ||
      msg.match(/column "([^"]+)" does not exist/i)

    if (missingMatch && missingMatch[1] && Object.prototype.hasOwnProperty.call(currentRow, missingMatch[1])) {
      delete currentRow[missingMatch[1]]
      continue
    }
    break
  }
  return false
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, discount, coupon, total, clear } = useCart()
  const { settings } = useSettings()
  const isOpen = settings?.isOpen !== false

  const [initialDefaults] = useState(() => getInitialCustomerDefaults())

  const [user, setUser] = useState(() => {
    try { return auth.getCurrentUser() } catch { return null }
  })
  const [orderType, setOrderType] = useState('delivery')
  const [name, setName] = useState(initialDefaults.name)
  const [phone, setPhone] = useState(initialDefaults.phone)
  const [district, setDistrict] = useState(initialDefaults.district)
  const [street, setStreet] = useState(initialDefaults.street)
  const [payment, setPayment] = useState('cash')
  const [paymentTouched, setPaymentTouched] = useState(false)
  const [notes, setNotes] = useState('')
  const [location, setLocation] = useState(null)
  const [gpsBusy, setGpsBusy] = useState(false)
  const [gpsErr, setGpsErr] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const unsub = auth.onAuthChange((u) => {
      setUser(u || null)
      if (u?.displayName) {
        setName((prev) => prev.trim() ? prev : u.displayName)
      }
    })
    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [])

  useEffect(() => {
    if (!user?.id) return
    let active = true
    const customerId = `cust_${String(user.id).replace(/[^a-zA-Z0-9_-]/g, '_')}`
    db.getShared('customers', customerId)
      .then((existing) => {
        if (!active || !existing) return
        if (existing.name) setName((prev) => prev.trim() ? prev : existing.name)
        if (existing.phone) setPhone((prev) => prev.trim() ? prev : existing.phone)
        if (existing.district) setDistrict((prev) => prev.trim() ? prev : existing.district)
        if (existing.street) setStreet((prev) => prev.trim() ? prev : existing.street)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user?.id])

  const deliveryFee = orderType === 'delivery' ? Math.max(0, Number(settings?.deliveryFee) || 0) : 0
  const grandTotal = Math.max(0, (Number(total) || 0) + deliveryFee)

  const hasAddressProgress = Boolean(district.trim() || street.trim() || location)
  const currentStep =
    orderType === 'pickup'
      ? paymentTouched ? 3 : 2
      : paymentTouched ? 4 : hasAddressProgress ? 3 : 2

  if (!items.length) {
    return (
      <div className="max-w-md mx-auto w-full px-4 pt-16 pb-28 text-center">
        <h1 className="font-display gold-text text-2xl">سلتك فارغة</h1>
        <p className="text-[13px] text-slate-500 mt-2">أضف عناصر قبل إتمام الطلب.</p>
        <Link to="/" className="btn-gold inline-flex px-5 py-3 mt-5 text-[14px]">استعراض العناصر</Link>
      </div>
    )
  }

  const grabLocation = async () => {
    setGpsBusy(true)
    setGpsErr('')
    try {
      const pos = await maps.getCurrentLocation()
      if (pos && typeof pos.lat === 'number' && typeof pos.lng === 'number') {
        setLocation({
          lat: pos.lat,
          lng: pos.lng,
          link: `https://www.google.com/maps?q=${pos.lat},${pos.lng}`,
        })
      } else {
        setGpsErr('لم نتمكن من قراءة موقعك. تأكد من السماح بالوصول للموقع.')
      }
    } catch {
      setGpsErr('لم نتمكن من تحديد موقعك. يمكنك كتابة العنوان يدويًا.')
    } finally {
      setGpsBusy(false)
    }
  }

  const saveCustomerProfile = async (activeUser, cleanPhone, addr, orderNo) => {
    const cleanName = name.trim()
    const cleanDistrict = addr?.district || district.trim() || ''
    const cleanStreet = addr?.street || street.trim() || ''

    writeSavedCustomerProfile({
      name: cleanName,
      phone: cleanPhone,
      district: cleanDistrict,
      street: cleanStreet,
    })

    if (!activeUser?.id) return
    const customerId = `cust_${String(activeUser.id).replace(/[^a-zA-Z0-9_-]/g, '_')}`
    let previousCount = 0
    let createdAt = new Date().toISOString()

    try {
      const existing = await db.getShared('customers', customerId)
      if (existing) {
        previousCount = Number(existing.ordersCount) || 0
        if (existing.createdAt) createdAt = existing.createdAt
      }
    } catch {
      // تجاهل
    }

    const nowIso = new Date().toISOString()
    const customerRecord = {
      userId: activeUser.id,
      email: activeUser.email || '',
      accountName: activeUser.displayName || '',
      name: cleanName,
      phone: cleanPhone,
      district: cleanDistrict,
      street: cleanStreet,
      addressLine: cleanDistrict || cleanStreet ? `${cleanDistrict} — ${cleanStreet}` : '',
      lastOrderType: orderType,
      lastOrderNo: orderNo,
      lastOrderTotal: grandTotal,
      lastOrderAt: nowIso,
      ordersCount: previousCount + 1,
      createdAt,
      updatedAt: nowIso,
    }

    try {
      await db.upsertShared('customers', customerRecord, customerId)
    } catch {
      // عدم إيقاف إتمام الطلب
    }
  }

  const tryPersistRemoteOrder = async (payload, fallbackId) => {
    const attempts = [
      () => db.insertShared('orders', payload, fallbackId),
      () => db.insertShared('orders', payload),
      () => db.insert('orders', payload, fallbackId),
      () => db.insert('orders', payload),
    ]

    let lastErr = null
    for (const run of attempts) {
      try {
        const res = await run()
        const remoteId = res?.id || res?.data?.id || res?.row?.id
        return { saved: true, id: remoteId || fallbackId, error: null }
      } catch (e) {
        lastErr = e
      }
    }
    return { saved: false, id: fallbackId, error: lastErr }
  }

  const submit = async () => {
    setError('')
    const cleanPhone = normalizePhone(phone)
    if (!name.trim()) return setError('الرجاء كتابة الاسم')
    if (!/^05\d{8}$/.test(cleanPhone)) return setError('رقم الجوال غير صحيح — اكتبه بصيغة 05xxxxxxxx')
    if (orderType === 'delivery' && !district.trim()) return setError('الرجاء كتابة الحي')
    if (orderType === 'delivery' && !street.trim()) return setError('الرجاء كتابة الشارع أو رقم المبنى')

    setSending(true)
    try {
      const currentAuthUser = user || auth.getCurrentUser()
      const activeUser = currentAuthUser || {
        id: `guest_${Date.now().toString(36)}`,
        email: '',
        displayName: name.trim(),
      }

      const id = newId()
      const orderNo = String(Date.now()).slice(-5)
      const nowIso = new Date().toISOString()
      const orderItems = items.map((i) => ({
        id: i.id,
        name: i.name,
        optionLabel: i.optionLabel || '',
        price: Number(i.price) || 0,
        qty: Number(i.qty) || 1,
        notes: i.notes || '',
      }))
      const addr = orderType === 'delivery'
        ? { district: district.trim(), street: street.trim() }
        : null

      const payload = {
        id,
        orderNo,
        orderNumber: orderNo,
        status: 'جديد',
        deliveryStatus: 'assigned',
        orderType,
        customerUserId: activeUser.id,
        customerEmail: activeUser.email || '',
        customer: { name: name.trim(), phone: cleanPhone, userId: activeUser.id },
        address: addr,
        location: orderType === 'delivery' ? (location || null) : null,
        payment,
        paymentLabel: PAYMENT_LABEL[payment],
        items: orderItems,
        subtotal: Number(subtotal) || 0,
        discount: Number(discount) || 0,
        couponCode: coupon?.code || '',
        deliveryFee,
        total: grandTotal,
        notes: notes.trim(),
        customerName: name.trim(),
        customerPhone: cleanPhone,
        district: addr?.district || district.trim() || '',
        street: addr?.street || street.trim() || '',
        neighborhood: addr?.district || district.trim() || '',
        addressLine: addr ? `${addr.district} — ${addr.street}` : '',
        paymentMethod: PAYMENT_LABEL[payment],
        totalAmount: grandTotal,
        itemsCount: orderItems.reduce((n, i) => n + (Number(i.qty) || 0), 0),
        itemsSummary: orderItemsSummary(orderItems),
        createdAt: nowIso,
      }

      const [remoteResult, deliverySynced] = await Promise.all([
        tryPersistRemoteOrder(payload, id),
        syncOrderToDeliveryTable(payload, id).catch(() => false),
      ])

      const finalId = remoteResult.id || id
      const finalOrder = {
        ...payload,
        id: finalId,
        _syncedRemote: remoteResult.saved || deliverySynced,
        _syncedDelivery: deliverySynced,
      }

      saveLocalOrder(finalOrder)
      await saveCustomerProfile(currentAuthUser, cleanPhone, addr, orderNo)

      clear()
      navigate(`/order/${finalId}`, {
        replace: true,
        state: {
          order: finalOrder,
          remoteSaved: remoteResult.saved || deliverySynced,
          remoteError: remoteResult.error?.message || '',
        },
      })
    } catch {
      setError('حدث خطأ غير متوقع أثناء تجهيز الطلب. حاول مرة أخرى.')
      setSending(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto w-full px-3 md:px-6 pt-4 pb-28 md:pb-12">
      <h1 className="font-display gold-text text-2xl mb-3">إتمام الطلب</h1>

      <div className="mb-3">
        <CheckoutStepper orderType={orderType} currentStep={currentStep} />
      </div>

      {!isOpen && (
        <div className="panel p-3 mb-3 flex items-start gap-2 border-amber-300 bg-amber-50 text-amber-900 text-[12px]">
          <AlertTriangle size={17} className="shrink-0 mt-0.5 text-amber-700" />
          <div>
            <div className="font-bold">الخدمة متوقفة حاليًا لاستقبال الطلبات</div>
            <p className="text-amber-800 mt-0.5">
              {settings?.closedMessage || 'يمكنك استعراض السلة أو التواصل معنا لمعرفة مواعيد العمل.'}
            </p>
          </div>
        </div>
      )}

      {user && (
        <div className="panel px-3.5 py-2.5 mb-3 flex items-center justify-between gap-2 text-[12px] bg-slate-50/80">
          <div className="flex items-center gap-2 min-w-0">
            <UserCheck size={15} className="text-emerald-700 shrink-0" />
            <span className="truncate text-slate-700">
              مسجل باسم: <strong className="text-slate-900">{user.displayName || user.email || 'عميل'}</strong>
            </span>
          </div>
          <span className="text-[11px] text-slate-500 shrink-0">حفظ تلقائي لبياناتك</span>
        </div>
      )}

      {/* نوع الاستلام */}
      <div className="panel p-3.5 mb-3">
        <div className="text-[12px] font-bold text-slate-700 mb-2">طريقة الاستلام</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setOrderType('delivery')}
            className={`rounded-xl border p-3 text-right transition flex items-center gap-2.5 ${
              orderType === 'delivery'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
            }`}
          >
            <Bike size={18} className="shrink-0" />
            <div>
              <div className="text-[13px] font-extrabold">توصيل للعنوان</div>
              <div className={`text-[11px] ${orderType === 'delivery' ? 'text-slate-300' : 'text-slate-500'}`}>
                {
