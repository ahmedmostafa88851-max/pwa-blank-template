import { useEffect, useMemo, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { X, Plus, Minus, StickyNote, Sparkles, UtensilsCrossed } from 'lucide-react'
import { BRAND, money } from '../constants'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSite'
import { db } from '../lib/db'
import SmartImage from './SmartImage'

const LOCAL_EXTRAS_KEY = 'template_side_extras_v1'
const DELETED_EXTRAS_KEY = 'template_deleted_side_extras_v1'

const SIDE_EXTRA_FONT_STYLE = {
  fontFamily: "'Aref Ruqaa', 'El Messiri', 'Cairo', sans-serif",
}

const BANQUET_TAG_CLASS =
  'not-italic font-bold tracking-normal text-slate-800 bg-slate-100 border-slate-300'

function buildFallbackSvg(label = 'إضافة') {
  const safeLabel = String(label || 'إضافة').replace(/[<>&"]/g, '').slice(0, 24)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
    <rect width="400" height="260" fill="#f8fafc"/>
    <rect x="14" y="14" width="372" height="232" rx="20" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <circle cx="200" cy="102" r="34" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>
    <path d="M184 106h32M187 106c0-9 6-15 13-15s13 6 13 15" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    <text x="200" y="166" text-anchor="middle" fill="#0f172a" font-family="Cairo, Arial, sans-serif" font-size="22" font-weight="700">${safeLabel}</text>
    <text x="200" y="194" text-anchor="middle" fill="#64748b" font-family="Cairo, Arial, sans-serif" font-size="13">إضافة متاحة</text>
  </svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

const FIXED_EXTRA_IMAGES_BY_ID = {}
const FIXED_EXTRA_IMAGES_BY_NAME = {}

function readList(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

function normalizeText(val) {
  return typeof val === 'string' ? val.trim() : ''
}

function canonicalName(val = '') {
  return String(val || '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function sanitizePathOrUrl(raw) {
  let clean = normalizeText(raw)
  if (!clean) return ''
  if (clean.startsWith('blob:')) return ''
  if (/^(https?:\/\/|data:image\/)/i.test(clean)) return clean
  clean = clean.replace(/^\.\/+/, '').replace(/^public\/+/i, '')
  if (!clean.startsWith('/')) clean = `/${clean}`
  return clean
}

function isValidImageUrl(url) {
  const clean = normalizeText(url)
  if (!clean) return false
  if (clean.startsWith('blob:')) return false
  return /^https?:\/\//i.test(clean) || clean.startsWith('/') || clean.startsWith('data:image/')
}

function extractFromAnySource(val) {
  if (!val) return ''
  if (typeof val === 'string') {
    const trimmed = val.trim()
    if (!trimmed) return ''
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        return extractFromAnySource(JSON.parse(trimmed))
      } catch {
        return ''
      }
    }
    const normalized = sanitizePathOrUrl(trimmed)
    return isValidImageUrl(normalized) ? normalized : ''
  }
  if (Array.isArray(val)) {
    for (const item of val) {
      const found = extractFromAnySource(item)
      if (found) return found
    }
    return ''
  }
  if (typeof val === 'object') {
    const fields = [
      val.image,
      val.imageUrl,
      val.image_url,
      val.url,
      val.src,
      val.img,
      val.photo,
      val.photoUrl,
      val.photo_url,
      val.thumb,
      val.thumbnail,
      val.pic,
      val.picture,
      val.media,
      val.path,
      val.data?.image,
      val.data?.imageUrl,
      val.data?.image_url,
      val.data?.url,
    ]
    for (const f of fields) {
      const found = extractFromAnySource(f)
      if (found) return found
    }
  }
  return ''
}

function resolveImageUrl(...candidates) {
  for (const c of candidates) {
    const found = extractFromAnySource(c)
    if (found) return found
  }
  return ''
}

function resolveExtraFallbackImage(id, label) {
  const idKey = id != null ? String(id).trim() : ''
  const nameKey = normalizeText(label)
  return (
    resolveImageUrl(
      idKey ? FIXED_EXTRA_IMAGES_BY_ID[idKey] : '',
      nameKey ? FIXED_EXTRA_IMAGES_BY_NAME[nameKey] : '',
    ) || buildFallbackSvg(nameKey || 'إضافة')
  )
}

function toNumber(val, fallback = 0) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback
  if (typeof val === 'string') {
    const cleaned = val.replace(/[^\d.-]/g, '')
    const n = Number(cleaned)
    return Number.isFinite(n) ? n : fallback
  }
  return fallback
}

function isHalfLabel(label = '') {
  const txt = String(label).trim()
  return txt.includes('نصف') || txt.includes('نص') || txt.includes('0.5')
}

function compactQuickLabel(label = '') {
  const txt = String(label).trim()
  if (!txt) return 'حجم'
  if (/ربع/.test(txt)) return 'ربع'
  if (/نصف|نص/.test(txt)) return 'نص'
  if (/كامل/.test(txt)) return 'كامل'
  return txt.length > 14 ? `${txt.slice(0, 13)}…` : txt
}

function resolveItemPrice(item) {
  const direct = toNumber(item?.price ?? item?.basePrice ?? item?.cost ?? item?.amount, 0)
  if (direct > 0) return direct

  if (Array.isArray(item?.options) && item.options.length) {
    const sizeOpts = item.options.filter((o) => (o.group || 'size') === 'size')
    for (const opt of sizeOpts) {
      const p = toNumber(opt?.price, 0)
      if (p > 0) return p
    }
  }

  if (Array.isArray(item?.sizes) && item.sizes.length) {
    for (const sz of item.sizes) {
      const p = toNumber(sz?.price ?? sz?.amount ?? sz?.cost, 0)
      if (p > 0) {
        const mult = toNumber(sz?.mult, isHalfLabel(sz?.label || sz?.name) ? 0.5 : 1)
        return mult > 0 ? Math.round(p / mult) : p
      }
    }
  }

  return 0
}

function ExtraCardImage({ src, fallbackSrc, alt }) {
  const resolved = resolveImageUrl(src)
  const initialSrc = resolved || fallbackSrc
  const [currentSrc, setCurrentSrc] = useState(initialSrc)

  useEffect(() => {
    const nextResolved = resolveImageUrl(src)
    setCurrentSrc(nextResolved || fallbackSrc)
  }, [src, fallbackSrc])

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc)
    }
  }

  return (
    <div className="relative h-24 w-full overflow-hidden rounded-xl bg-slate-100 mb-2.5 border border-slate-200">
      <SmartImage
        src={currentSrc}
        fallbackSrc={fallbackSrc}
        onError={handleError}
        alt={alt}
        className="h-full w-full object-cover"
      />
    </div>
  )
}

function QuantityStepper({ value, min = 0, max = 99, onChange, size = 'md' }) {
  const current = toNumber(value, 0)
  const isSmall = size === 'sm'
  const btnCls = isSmall
    ? 'h-7 w-7 rounded-lg text-slate-700 hover:text-slate-900 hover:bg-slate-200/70'
    : 'h-8 w-8 rounded-lg text-white bg-slate-900 hover:bg-slate-800 shadow-xs'

  return (
    <div
      className={`inline-flex items-center shrink-0 ${
        isSmall
          ? 'rounded-xl border border-slate-200 bg-slate-50 p-0.5 gap-1'
          : 'rounded-xl border border-slate-300 bg-white p-1 gap-1.5'
      }`}
    >
      <button
        type="button"
        disabled={current <= min}
        onClick={() => onChange(Math.max(min, current - 1))}
        aria-label="تقليل الكمية"
        className={`grid place-items-center transition active:scale-95 disabled:opacity-35 disabled:pointer-events-none ${btnCls}`}
      >
        <Minus size={isSmall ? 13 : 15} strokeWidth={2.5} />
      </button>

      <span
        className={`${
          isSmall ? 'min-w-5 text-[12px]' : 'min-w-6 text-[13.5px]'
        } text-center font-extrabold text-slate-900 tabular-nums`}
      >
        {current}
      </span>

      <button
        type="button"
        disabled={current >= max}
        onClick={() => onChange(Math.min(max, current + 1))}
        aria-label="زيادة الكمية"
        className={`grid place-items-center transition active:scale-95 disabled:opacity-35 disabled:pointer-events-none ${btnCls}`}
      >
        <Plus size={isSmall ? 13 : 15} strokeWidth={2.5} />
      </button>
    </div>
  )
}

function SectionCard({ icon: Icon, title, hint, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs">
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 min-w-0">
          {Icon && (
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 shrink-0">
              <Icon size={14} />
            </span>
          )}
          <h4 className="text-[14px] font-extrabold text-slate-900 truncate">{title}</h4>
        </div>
        {hint && (
          <span className="shrink-0 text-[11px] font-medium text-slate-500">{hint}</span>
        )}
      </div>
      {children}
    </section>
  )
}

export default function ItemSheet({ item, image, onClose }) {
  const { add } = useCart()
  const { settings } = useSettings()

  const [remoteExtras, setRemoteExtras] = useState([])
  const [localExtras, setLocalExtras] = useState(() => readList(LOCAL_EXTRAS_KEY))
  const [deletedExtraIds, setDeletedExtraIds] = useState(() =>
    readList(DELETED_EXTRAS_KEY).map(String),
  )

  const loadRemoteExtras = useCallback(async () => {
    try {
      const fetchFn =
        typeof db?.selectShared === 'function'
          ? db.selectShared.bind(db)
          : db?.listShared?.bind(db)
      if (!fetchFn) return
      const rows = await fetchFn('side_extras')
      if (Array.isArray(rows)) {
        setRemoteExtras(rows.filter(Boolean))
      }
    } catch {
      // الاعتماد على النسخة المحلية في حال تعذر الجلب
    }
  }, [])

  useEffect(() => {
    if (!item) return
    setLocalExtras(readList(LOCAL_EXTRAS_KEY))
    setDeletedExtraIds(readList(DELETED_EXTRAS_KEY).map(String))
    loadRemoteExtras()

    let unsub = null
    if (typeof db?.subscribeShared === 'function') {
      try {
        unsub = db.subscribeShared('side_extras', (ev) => {
          if (Array.isArray(ev?.rows)) {
            setRemoteExtras(ev.rows.filter(Boolean))
          } else {
            loadRemoteExtras()
          }
        })
      } catch {
        // تجاهل خطأ الاشتراك اللحظي
      }
    }
    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [item, loadRemoteExtras])

  useEffect(() => {
    const onStorage = (e) => {
      if (!e || !e.key || e.key === LOCAL_EXTRAS_KEY) {
        setLocalExtras(readList(LOCAL_EXTRAS_KEY))
      }
      if (!e || !e.key || e.key === DELETED_EXTRAS_KEY) {
        setDeletedExtraIds(readList(DELETED_EXTRAS_KEY).map(String))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const managedSideExtras = useMemo(() => {
    const deletedSet = new Set(deletedExtraIds.map(String))
    const sourceList = [...remoteExtras, ...localExtras]

    const map = new Map()
    const nameIndex = new Map()

    for (const rawRow of sourceList) {
      if (!rawRow || typeof rawRow !== 'object') continue
      const row =
        rawRow.data && typeof rawRow.data === 'object' ? { ...rawRow.data, ...rawRow } : rawRow
      const label = normalizeText(row.label || row.name || '')
      const canon = canonicalName(label)
      const idKey = row.id != null ? String(row.id).trim() : canon
      const existingKey =
        map.has(idKey) ? idKey : canon && nameIndex.has(canon) ? nameIndex.get(canon) : idKey

      if (deletedSet.has(idKey) || deletedSet.has(existingKey)) continue
      if (row.available === false) continue
      if (!label && !existingKey) continue

      const prev = map.get(existingKey)
      const finalLabel = label || prev?.label || 'إضافة'
      const price = toNumber(row.price ?? row.amount, prev ? prev.price : 0)
      const fallbackImg = resolveExtraFallbackImage(existingKey, finalLabel)
      const img = resolveImageUrl(row, prev?.image) || fallbackImg
      const sort = toNumber(row.sort, prev ? prev.sort : 99)
      const promoTag =
        row.promoTag !== undefined ? normalizeText(row.promoTag) : prev?.promoTag ?? ''

      const entry = {
        id: existingKey,
        label: finalLabel,
        price,
        promoTag,
        image: img,
        fallbackImage: fallbackImg,
        sort,
      }

      map.set(existingKey, entry)
      if (canon) nameIndex.set(canon, existingKey)
    }

    return Array.from(map.values()).sort((a, b) => (a.sort || 0) - (b.sort || 0))
  }, [remoteExtras, localExtras, deletedExtraIds])

  const basePrice = useMemo(() => resolveItemPrice(item), [item])

  const itemOptions = useMemo(() => {
    return Array.isArray(item?.options)
      ? item.options.filter((o) => String(o?.label || '').trim())
      : []
  }, [item?.options])

  const sizeRows = useMemo(() => {
    const optionSizes = itemOptions.filter((o) => (o.group || 'size') === 'size')
    if (optionSizes.length > 0) {
      return optionSizes.map((o, idx) => {
        const label = o.label.trim()
        const price = toNumber(o.price, 0)
        const mult = isHalfLabel(label) ? 0.5 : 1
        return {
          id: o.id || `opt-size-${idx}`,
          label,
          price,
          mult,
          note: o.note || '',
        }
      })
    }

    if (Array.isArray(item?.sizes) && item.sizes.length) {
      return item.sizes.map((sz, idx) => {
        const label = sz?.label || sz?.name || 'حجم'
        const rawP = toNumber(sz?.price ?? sz?.amount ?? sz?.cost, 0)
        const mult = toNumber(sz?.mult, isHalfLabel(label) ? 0.5 : 1)
        const computedPrice = rawP > 0 ? rawP : Math.round(basePrice * mult)
        return {
          id: sz?.id || label || `size-${idx}`,
          label,
          price: computedPrice,
          mult,
        }
      })
    }

    if (basePrice > 0) {
      return [{ id: 'std', label: 'الباقة الأساسية', price: basePrice, mult: 1 }]
    }

    return []
  }, [itemOptions, item?.sizes, basePrice])

  const quickPortions = useMemo(() => {
    if (sizeRows.length > 1) {
      return sizeRows.map((r) => ({
        id: r.id,
        label: compactQuickLabel(r.label),
        mult: r.mult,
      }))
    }
    return []
  }, [sizeRows])

  const choiceOptions = useMemo(() => {
    const optionChoices = itemOptions.filter((o) => o.group === 'choice')
    if (optionChoices.length > 0) {
      return optionChoices.map((o, idx) => ({
        id: o.id || `choice-${idx}`,
        label: o.label.trim(),
        price: toNumber(o.price, 0),
        image: resolveImageUrl(o, o.image, o.imageUrl),
      }))
    }
    if (Array.isArray(item?.riceOptions) && item.riceOptions.length) {
      return item.riceOptions.map((r, idx) => ({
        id: r?.id || r?.label || `choice-${idx}`,
        label: r?.label || r?.name || 'خيار',
        price: toNumber(r?.price ?? r?.amount, 0),
        image: resolveImageUrl(r, r?.image, r?.imageUrl),
      }))
    }
    return []
  }, [itemOptions, item?.riceOptions])

  const sideExtras = useMemo(() => {
    const findManagedMatch = (id, label) => {
      const canon = canonicalName(label)
      return managedSideExtras.find(
        (m) =>
          (id && String(m.id) === String(id)) ||
          (canon && canonicalName(m.label) === canon),
      )
    }

    const optionExtras = itemOptions.filter((o) => o.group === 'extra')
    if (optionExtras.length > 0) {
      return optionExtras.map((o, idx) => {
        const label = o.label.trim()
        const matched = findManagedMatch(o.id, label)
        const fallbackImg = matched?.fallbackImage || resolveExtraFallbackImage(o.id, label)
        const resolvedImg =
          resolveImageUrl(matched?.image, o, o.image, o.imageUrl) || fallbackImg
        return {
          id: matched?.id || o.id || `extra-${idx}`,
          label: matched?.label || label,
          price: matched ? matched.price : toNumber(o.price, 0),
          promoTag: matched ? matched.promoTag : '',
          image: resolvedImg,
          fallbackImage: fallbackImg,
        }
      })
    }

    if (Array.isArray(item?.extras) && item.extras.length) {
      return item.extras.map((ex, idx) => {
        const label = ex?.label || ex?.name || 'إضافة'
        const matched = findManagedMatch(ex?.id, label)
        const fallbackImg = matched?.fallbackImage || resolveExtraFallbackImage(ex?.id, label)
        const resolvedImg =
          resolveImageUrl(matched?.image, ex, ex?.image, ex?.imageUrl) || fallbackImg
        return {
          id: matched?.id || ex?.id || label || `extra-${idx}`,
          label: matched?.label || label,
          price: matched ? matched.price : toNumber(ex?.price ?? ex?.amount, 0),
          promoTag: matched ? matched.promoTag : normalizeText(ex?.promoTag),
          image: resolvedImg,
          fallbackImage: fallbackImg,
        }
      })
    }

    return managedSideExtras
  }, [itemOptions, item?.extras, managedSideExtras])

  const [sizeCounts, setSizeCounts] = useState({})
  const [activeQuickId, setActiveQuickId] = useState('')
  const [choiceCounts, setChoiceCounts] = useState({})
  const [lastChoiceId, setLastChoiceId] = useState('')
  const [extraCounts, setExtraCounts] = useState({})
  const [orderQty, setOrderQty] = useState(1)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!item) return
    const initialSizes = {}
    if (sizeRows.length > 0) {
      initialSizes[sizeRows[0].id] = 1
    }
    setSizeCounts(initialSizes)
    setActiveQuickId(sizeRows[0]?.id || '')
    setChoiceCounts({})
    setLastChoiceId('')
    setExtraCounts({})
    setOrderQty(1)
    setNotes('')
  }, [item?.id, sizeRows])

  useEffect(() => {
    if (!item) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  if (!item) return null

  const setMapCount = (setter, id, nextVal) => {
    const clean = Math.max(0, Math.min(99, toNumber(nextVal, 0)))
    setter((prev) => {
      const copy = { ...prev }
      if (clean <= 0) delete copy[id]
      else copy[id] = clean
      return copy
    })
  }

  const handleChoiceChange = (choiceId, nextVal) => {
    const clean = Math.max(0, Math.min(99, toNumber(nextVal, 0)))
    setChoiceCounts((prev) => {
      const copy = { ...prev }
      if (clean <= 0) delete copy[choiceId]
      else copy[choiceId] = clean
      return copy
    })
    if (clean > 0) {
      setLastChoiceId(choiceId)
    } else if (lastChoiceId === choiceId) {
      setLastChoiceId('')
    }
  }

  const handleQuickPortion = (qp) => {
    setActiveQuickId(qp.id)
    if (sizeRows.length === 0) return
    const matched = sizeRows.find((r) => r.id === qp.id) || sizeRows[0]
    setSizeCounts(matched ? { [matched.id]: 1 } : {})
  }

  const sizesSubtotal = useMemo(() => {
    return sizeRows.reduce((sum, row) => {
      const c = toNumber(sizeCounts[row.id], 0)
      return sum + row.price * c
    }, 0)
  }, [sizeRows, sizeCounts])

  const totalPortionsCount = useMemo(() => {
    const sum = Object.values(sizeCounts).reduce((acc, v) => acc + toNumber(v, 0), 0)
    return sum > 0 ? sum : 1
  }, [sizeCounts])

  const choiceSubtotal = useMemo(() => {
    return choiceOptions.reduce((sum, r) => {
      const c = toNumber(choiceCounts[r.id], 0)
      return sum + r.price * c
    }, 0)
  }, [choiceOptions, choiceCounts])

  const extrasSubtotal = useMemo(() => {
    return sideExtras.reduce((sum, ex) => {
      const c = toNumber(extraCounts[ex.id], 0)
      return sum + ex.price * c
    }, 0)
  }, [sideExtras, extraCounts])

  const singleItemPrice = useMemo(() => {
    const hasAnySizeSelected = Object.values(sizeCounts).some((v) => toNumber(v, 0) > 0)
    const base = hasAnySizeSelected ? sizesSubtotal : basePrice
    return Math.max(0, base + choiceSubtotal + extrasSubtotal)
  }, [sizeCounts, sizesSubtotal, basePrice, choiceSubtotal, extrasSubtotal])

  const finalQty = Math.max(1, toNumber(orderQty, 1))
  const totalPrice = singleItemPrice * finalQty

  const isOpen = settings?.isOpen !== false
  const closedText = settings?.closedMessage || 'غير متاح حاليًا لاستقبال الطلبات'

  const activeChoiceObj = useMemo(() => {
