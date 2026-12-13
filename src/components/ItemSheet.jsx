import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { X, Plus, Minus, StickyNote, Sparkles, UtensilsCrossed, Maximize2 } from 'lucide-react'
import { BRAND, money } from '../constants'
import { useCart } from '../hooks/useCart'
import { useSettings } from '../hooks/useSite'
import SmartImage from './SmartImage'

const BANQUET_TAG_CLASS =
  'not-italic font-bold tracking-normal text-slate-800 bg-slate-100 border-slate-300'

function buildFallbackSvg(label = 'صنف') {
  const safeLabel = String(label || 'صنف').replace(/[<>&"]/g, '').slice(0, 24)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
    <rect width="400" height="260" fill="#f8fafc"/>
    <rect x="14" y="14" width="372" height="232" rx="20" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <circle cx="200" cy="102" r="34" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>
    <path d="M184 106h32M187 106c0-9 6-15 13-15s13 6 13 15" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
    <text x="200" y="166" text-anchor="middle" fill="#0f172a" font-family="Cairo, Arial, sans-serif" font-size="22" font-weight="700">${safeLabel}</text>
    <text x="200" y="194" text-anchor="middle" fill="#64748b" font-family="Cairo, Arial, sans-serif" font-size="13">متاح للطلب</text>
  </svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

function normalizeText(val) {
  return typeof val === 'string' ? val.trim() : ''
}

function sanitizePathOrUrl(raw) {
  let clean = normalizeText(raw)
  if (!clean) return ''
  if (clean.startsWith('blob:')) return clean
  if (/^(https?:\/\/|data:image\/)/i.test(clean)) return clean
  clean = clean.replace(/^\.\/+/, '').replace(/^public\/+/i, '')
  if (!clean.startsWith('/')) clean = `/${clean}`
  return clean
}

function isValidImageUrl(url) {
  const clean = normalizeText(url)
  if (!clean) return false
  if (clean.startsWith('blob:')) return true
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

  const [sizeCounts, setSizeCounts] = useState({})
  const [activeQuickId, setActiveQuickId] = useState('')
  const [choiceCounts, setChoiceCounts] = useState({})
  const [lastChoiceId, setLastChoiceId] = useState('')
  const [orderQty, setOrderQty] = useState(1)
  const [notes, setNotes] = useState('')
  const [zoomOpen, setZoomOpen] = useState(false)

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
    setOrderQty(1)
    setNotes('')
    setZoomOpen(false)
  }, [item?.id, sizeRows])

  useEffect(() => {
    if (!item) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (zoomOpen) setZoomOpen(false)
        else onClose?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose, zoomOpen])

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

  const singleItemPrice = useMemo(() => {
    const hasAnySizeSelected = Object.values(sizeCounts).some((v) => toNumber(v, 0) > 0)
    const base = hasAnySizeSelected ? sizesSubtotal : basePrice
    return Math.max(0, base + choiceSubtotal)
  }, [sizeCounts, sizesSubtotal, basePrice, choiceSubtotal])

  const finalQty = Math.max(1, toNumber(orderQty, 1))
  const totalPrice = singleItemPrice * finalQty

  const isOpen = settings?.isOpen !== false
  const closedText = settings?.closedMessage || 'غير متاح حاليًا لاستقبال الطلبات'

  const activeChoiceObj = useMemo(() => {
    if (!choiceOptions.length) return null
    if (lastChoiceId) {
      const found = choiceOptions.find((c) => c.id === lastChoiceId)
      if (found) return found
    }
    const firstSelected = choiceOptions.find((c) => toNumber(choiceCounts[c.id], 0) > 0)
    return firstSelected || choiceOptions[0]
  }, [choiceOptions, choiceCounts, lastChoiceId])

  const mainImageSrc = useMemo(() => {
    return (
      resolveImageUrl(activeChoiceObj?.image, image, item?.image, item?.imageUrl) ||
      buildFallbackSvg(item?.name || BRAND.name)
    )
  }, [activeChoiceObj, image, item])

  const buildOptionSummary = () => {
    const parts = []

    const selectedSizes = sizeRows
      .map((r) => ({ label: r.label, count: toNumber(sizeCounts[r.id], 0) }))
      .filter((x) => x.count > 0)
    if (selectedSizes.length) {
      parts.push(selectedSizes.map((x) => (x.count > 1 ? `${x.label} ×${x.count}` : x.label)).join('، '))
    }

    const selectedChoices = choiceOptions
      .map((c) => ({ label: c.label, count: toNumber(choiceCounts[c.id], 0) }))
      .filter((x) => x.count > 0)
    if (selectedChoices.length) {
      parts.push(selectedChoices.map((x) => (x.count > 1 ? `${x.label} ×${x.count}` : x.label)).join('، '))
    }

    return parts.join(' | ')
  }

  const handleAddToCart = () => {
    if (!isOpen) return
    const optionLabel = buildOptionSummary()
    const signature = JSON.stringify({
      itemId: item.id,
      optionLabel,
      price: singleItemPrice,
      notes: notes.trim(),
    })

    add({
      id: `${item.id}_${btoa(unescape(encodeURIComponent(signature))).slice(0, 12)}`,
      itemId: item.id,
      name: item.name,
      image: mainImageSrc,
      optionLabel,
      price: singleItemPrice,
      qty: finalQty,
      notes: notes.trim(),
    })
    onClose?.()
  }

  const content = (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-200 bg-slate-50 shadow-2xl">
        {/* رأس النافذة */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
              <UtensilsCrossed size={12} />
              <span>{BRAND.name}</span>
            </div>
            <h3 className="font-display text-xl gold-text leading-snug truncate">{item.name}</h3>
            {item.desc && (
              <p className="mt-0.5 text-[12px] text-slate-600 line-clamp-2">{item.desc}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="إغلاق"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        {/* محتوى النافذة */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div
              onClick={() => setZoomOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setZoomOpen(true)
                }
              }}
              aria-label="عرض الصورة كاملة"
              className="relative w-full min-h-48 max-h-72 sm:max-h-80 bg-white flex items-center justify-center p-2 cursor-zoom-in"
            >
              <SmartImage
                src={mainImageSrc}
                fallbackSrc={buildFallbackSvg(item.name)}
                alt={item.name}
                className="max-h-68 sm:max-h-76 w-auto max-w-full object-contain rounded-xl"
              />
              {item.badge && (
                <span
                  className={`absolute top-2.5 right-2.5 rounded-full border px-2.5 py-0.5 text-[11px] ${BANQUET_TAG_CLASS}`}
                >
                  {item.badge}
                </span>
              )}
              <span
                className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-slate-800 shadow-xs"
              >
                <Maximize2 size={12} />
                <span>تكبير</span>
              </span>
            </div>
          </div>

          {/* الأحجام / الباقات */}
          {sizeRows.length > 0 && (
            <SectionCard
              icon={Sparkles}
              title="الحجم أو الباقة"
              hint={totalPortionsCount > 0 ? `المحدد: ${totalPortionsCount}` : undefined}
            >
              {quickPortions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {quickPortions.map((qp) => {
                    const isQuickActive = activeQuickId === qp.id
                    return (
                      <button
                        key={qp.id}
                        type="button"
                        onClick={() => handleQuickPortion(qp)}
                        className={`rounded-full border px-3 py-1 text-[11.5px] font-bold transition ${
                          isQuickActive
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {qp.label}
                      </button>
                    )
                  })}
                </div>
              )}

              <div className="space-y-2">
                {sizeRows.map((row) => {
                  const count = toNumber(sizeCounts[row.id], 0)
                  return (
                    <div
                      key={row.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition ${
                        count > 0
                          ? 'border-slate-900 bg-slate-50/90'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-extrabold text-slate-900 truncate">
                          {row.label}
                        </div>
                        {row.note && (
                          <div className="text-[11px] text-slate-500">{row.note}</div>
                        )}
                        <div className="text-[12px] font-bold text-slate-700 mt-0.5">
                          {row.price > 0 ? money(row.price) : 'حسب الاختيار'}
                        </div>
                      </div>
                      <QuantityStepper
                        value={count}
                        min={0}
                        max={99}
                        size="sm"
                        onChange={(next) => setMapCount(setSizeCounts, row.id, next)}
                      />
                    </div>
                  )
                })}
              </div>
            </SectionCard>
          )}

          {/* الخيارات الإضافية للعنصر */}
          {choiceOptions.length > 0 && (
            <SectionCard icon={UtensilsCrossed} title="خيارات التجهيز">
              <div className="space-y-2">
                {choiceOptions.map((ch) => {
                  const count = toNumber(choiceCounts[ch.id], 0)
                  return (
                    <div
                      key={ch.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition ${
                        count > 0
                          ? 'border-slate-900 bg-slate-50/90'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {ch.image && (
                          <SmartImage
                            src={ch.image}
                            alt={ch.label}
                            className="h-11 w-11 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-[13px] font-extrabold text-slate-900 truncate">
                            {ch.label}
                          </div>
                          <div className="text-[11.5px] font-bold text-slate-600">
                            {ch.price > 0 ? `+ ${money(ch.price)}` : 'مشمول'}
                          </div>
                        </div>
                      </div>

                      <QuantityStepper
                        value={count}
                        min={0}
                        max={99}
                        size="sm"
                        onChange={(next) => handleChoiceChange(ch.id, next)}
                      />
                    </div>
                  )
                })}
              </div>
            </SectionCard>
          )}

          {/* ملاحظات */}
          <SectionCard icon={StickyNote} title="ملاحظات خاصة" hint="اختياري">
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="اكتب أي ملاحظات للتجهيز أو التقديم..."
              className="field py-2 text-[12.5px]"
            />
          </SectionCard>
        </div>

        {/* شريط الإضافة السفلي */}
        <div className="border-t border-slate-200 bg-white px-4 py-3">
          {!isOpen && (
            <div className="mb-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-center text-[11.5px] font-bold text-rose-700">
              {closedText}
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <QuantityStepper
              value={finalQty}
              min={1}
              max={99}
              onChange={(next) => setOrderQty(next)}
            />

            <button
              type="button"
              disabled={!isOpen}
              onClick={handleAddToCart}
              className="btn-gold flex-1 py-2.5 px-4 text-[13.5px] flex items-center justify-between gap-2 disabled:opacity-50"
            >
              <span>إضافة إلى السلة</span>
              <span className="font-extrabold">{money(totalPrice)}</span>
            </button>
          </div>
        </div>

        {zoomOpen && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/85 p-4"
            onClick={() => setZoomOpen(false)}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="إغلاق المعاينة"
              className="absolute top-4 left-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-900 shadow-lg"
            >
              <X size={20} />
            </button>
            <SmartImage
              src={mainImageSrc}
              fallbackSrc={buildFallbackSvg(item.name)}
              alt={item.name}
              className="max-h-[85dvh] max-w-full object-contain rounded-2xl bg-white p-2 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    </div>
  )

  if (typeof document === 'undefined') return content
  return createPortal(content, document.body)
    }
