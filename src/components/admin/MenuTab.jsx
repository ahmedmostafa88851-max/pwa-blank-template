import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Plus, Pencil, Trash2, X, Loader2, Check } from 'lucide-react'
import { useMenu } from '../../hooks/useSite'
import { BRAND, CATEGORIES, money } from '../../constants'
import { buildMirroredMenu } from '../../../data/khayalaMenu'
import ImagePicker from '../ImagePicker'

const LOCAL_MENU_KEY = 'khayala_local_menu_v1'
const DELETED_MENU_KEY = 'khayala_deleted_menu_v1'
const BEST_SELLER_BADGE = 'الأكثر مبيعاً 🔥'

function isStaleLegacyImageUrl(url) {
  const clean = String(url || '').trim().toLowerCase()
  if (!clean) return false
  return clean.includes('fakhama') || clean.includes('alfakhamah') || clean.includes('bay-alfakhamah')
}

function sanitizeImageUrl(url) {
  const clean = typeof url === 'string' ? url.trim() : ''
  if (!clean || isStaleLegacyImageUrl(clean)) return ''
  return clean
}

function readList(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
}

function isItemBestSeller(item) {
  return Boolean(item?.bestSeller) || String(item?.badge || '').includes('الأكثر مبيع')
}

function emptyItem(category) {
  return {
    id: '',
    name: '',
    desc: '',
    category: category || CATEGORIES[0].key,
    priceOnRequest: false,
    available: true,
    bestSeller: false,
    image: '',
    imageSize: 'normal',
    badge: '',
    sort: 99,
    basePrice: '',
    options: [{ id: 'std', label: '', price: '', group: 'size' }],
  }
}

const OPTION_GROUPS = [
  { key: 'size', label: 'الحجم' },
  { key: 'choice', label: 'اختيار' },
  { key: 'extra', label: 'إضافة' },
]

const IMAGE_SIZES = [
  { key: 'normal', label: 'عادي', hint: 'صورة صغيرة', box: 'h-8' },
  { key: 'large', label: 'كبير', hint: 'صورة أطول', box: 'h-12' },
  { key: 'wide', label: 'ملء العرض', hint: 'بطاقة عريضة', box: 'h-8 w-14' },
]

function SizePicker({ value, onChange }) {
  const current = value || 'normal'
  return (
    <div>
      <div className="text-[11.5px] font-bold text-slate-600 mb-1.5">حجم صورة الصنف في المنيو</div>
      <div className="grid grid-cols-3 gap-1.5">
        {IMAGE_SIZES.map((s) => {
          const active = current === s.key
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onChange(s.key)}
              className={`rounded-xl border px-2 py-2 flex flex-col items-center gap-1 transition ${
                active
                  ? 'border-amber-500 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-slate-50 hover:border-slate-300 text-slate-700'
              }`}
            >
              <span className={`w-full rounded-md ${s.box} ${active ? 'bg-amber-300/70' : 'bg-slate-200'}`} />
              <span className={`text-[11.5px] font-bold ${active ? 'text-amber-900' : 'text-slate-700'}`}>{s.label}</span>
              <span className="text-[9.5px] text-slate-500">{s.hint}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Toggle({ on, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`h-6 w-11 rounded-full border transition-colors relative shrink-0 ${
        on ? 'bg-emerald-600 border-emerald-600' : 'bg-slate-200 border-slate-300'
      }`}
      aria-label="تفعيل"
    >
      <span className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-all ${on ? 'left-[2px]' : 'right-[2px]'}`} />
    </button>
  )
}

export default function MenuTab() {
  const { menu: baseMenu, loading } = useMenu()
  const [localItems, setLocalItems] = useState(() => readList(LOCAL_MENU_KEY))
  const [deletedIds, setDeletedIds] = useState(() => readList(DELETED_MENU_KEY).map(String))
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [warn, setWarn] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const onStorage = (e) => {
      if (!e || !e.key || e.key === LOCAL_MENU_KEY) setLocalItems(readList(LOCAL_MENU_KEY))
      if (!e || !e.key || e.key === DELETED_MENU_KEY) setDeletedIds(readList(DELETED_MENU_KEY).map(String))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const mergedItems = useMemo(() => {
    return buildMirroredMenu(baseMenu, localItems, deletedIds)
  }, [baseMenu, localItems, deletedIds])

  const grouped = useMemo(() => {
    return CATEGORIES.map((c) => ({
      ...c,
      items: mergedItems
        .filter((r) => r.category === c.key)
        .sort((a, b) => {
          const sa = Number(a.sort) || 0
          const sb = Number(b.sort) || 0
          if (sa !== sb) return sa - sb
          return (a._baseOrder ?? 0) - (b._baseOrder ?? 0)
        }),
    }))
  }, [mergedItems])

  const save = async () => {
    if (!editing) return
    setErr('')
    setWarn('')
    if (!editing.name.trim()) return setErr('اكتب اسم الصنف')

    const cleanImage = sanitizeImageUrl(editing.image)
    if (cleanImage.startsWith('blob:')) {
      return setErr('الرابط مؤقت من المتصفح، اختر صورة ليتم رفعها أو استخدم رابط صورة ثابت')
    }

    let options = (editing.options || [])
      .filter((o) => String(o.label).trim())
      .map((o) => ({
        id: o.id || `o${Math.random().toString(36).slice(2, 6)}`,
        label: o.label.trim(),
        note: (o.note || '').trim(),
        price: Number(o.price) || 0,
        group: o.group || 'size',
      }))

    if (!options.length) {
      const base = Number(editing.basePrice)
      if (!editing.priceOnRequest && !(base > 0)) {
        return setErr('اكتب سعر الصنف، أو فعّل «السعر عند التأكيد»، أو أضف أحجامًا بأسعارها')
      }
      options = [{ id: 'std', label: 'طلب', note: '', price: base > 0 ? base : 0, group: 'size' }]
    }

    const bestSeller = Boolean(editing.bestSeller)
    const rawBadge = String(editing.badge || '').trim()
    const resolvedBadge = bestSeller
      ? BEST_SELLER_BADGE
      : (rawBadge.includes('الأكثر مبيع') || rawBadge.includes('الأفضل مبيع') ? '' : rawBadge)

    const itemId = String(editing.id || `item_${Date.now().toString(36)}`).trim()
    const payload = {
      id: itemId,
      name: editing.name.trim(),
      desc: (editing.desc || '').trim(),
      category: editing.category,
      priceOnRequest: !!editing.priceOnRequest,
      available: editing.available !== false,
      bestSeller,
      image: cleanImage,
      imageSize: editing.imageSize || 'normal',
      badge: resolvedBadge,
      sort: Number(editing.sort) || 0,
      options,
    }

    setSaving(true)
    try {
      const exists = localItems.some((x) => String(x.id) === itemId)
      const updated = exists
        ? localItems.map((x) => (String(x.id) === itemId ? { ...x, ...payload } : x))
        : [...localItems, payload]
      writeList(LOCAL_MENU_KEY, updated)
      setLocalItems(updated)

      const nextDeleted = deletedIds.filter((x) => String(x) !== itemId)
      writeList(DELETED_MENU_KEY, nextDeleted)
      setDeletedIds(nextDeleted)

      setEditing(null)
      setMsg('تم حفظ الصنف ومطابقته مع منيو الصفحة الرئيسية ✓')
      setTimeout(() => setMsg(''), 3000)
    } catch {
      setErr('تعذر حفظ الصنف محليًا.')
    } finally {
      setSaving(false)
    }
  }

  const toggleAvailable = async (item) => {
    setErr('')
    setWarn('')
    const nextAvail = item.available === false
    const updatedItem = { ...item, available: nextAvail, image: sanitizeImageUrl(item.image) }
    const exists = localItems.some((x) => String(x.id) === String(item.id))
    const next = exists
      ? localItems.map((x) => (String(x.id) === String(item.id) ? updatedItem : x))
      : [...localItems, updatedItem]
    writeList(LOCAL_MENU_KEY, next)
    setLocalItems(next)
  }

  const removeItem = async (item) => {
    if (!window.confirm(`حذف "${item.name}" نهائيًا من المنيو؟`)) return
    setErr('')
    setWarn('')
    const idStr = String(item.id)
    const filteredLocal = localItems.filter((x) => String(x.id) !== idStr)
    writeList(LOCAL_MENU_KEY, filteredLocal)
    setLocalItems(filteredLocal)

    const nextDeleted = Array.from(new Set([...deletedIds, idStr]))
    writeList(DELETED_MENU_KEY, nextDeleted)
    setDeletedIds(nextDeleted)
  }

  const shell = document.getElementById('app-shell') || document.body

  return (
    <div className="text-slate-900">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="text-[13px] font-extrabold text-slate-900">إدارة منيو {BRAND.shortName}</div>
        <button
          type="button"
          onClick={() => { setErr(''); setWarn(''); setEditing(emptyItem('chicken')) }}
          className="btn-gold px-3 py-1.5 text-[12px] flex items-center gap-1.5 shrink-0"
        >
          <Plus size={14} /> صنف جديد
        </button>
      </div>

      {err && <div className="mb-2 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-[12px] font-bold text-rose-800">{err}</div>}
      {warn && <div className="mb-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[12px] font-bold text-amber-900">{warn}</div>}
      {msg && <div className="mb-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-[12px] font-bold text-emerald-800 flex items-center gap-1.5"><Check size={13} /> {msg}</div>}

      {loading && !mergedItems.length && <div className="h-24 rounded-2xl bg-slate-100 animate-pulse" />}

      <div className="space-y-3">
        {grouped.map((c) => (
          <div key={c.key} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[13px] font-extrabold text-slate-900">{c.name}</div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-500">{c.items.length} صنف</span>
                <button
                  type="button"
                  onClick={() => { setErr(''); setWarn(''); setMsg(''); setEditing(emptyItem(c.key)) }}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900 transition-colors hover:bg-amber-100"
                  aria-label={`إضافة صنف في ${c.name}`}
                >
                  <Plus size={12} /> إضافة
                </button>
              </div>
            </div>
            <div className="space-y-1.5">
              {c.items.map((item) => {
                const best = isItemBestSeller(item)
                const img = sanitizeImageUrl(item.image)
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-2.5 py-2"
                  >
                    <div className="h-10 w-10 shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 grid place-items-center">
                      {img
                        ? <img src={img} alt="" className="h-full w-full object-cover" />
                        : <span className="text-[9.5px] font-bold text-slate-500">بدون</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-[12.5px] font-extrabold truncate flex items-center gap-1 ${item.available === false ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                        <span className="truncate">{item.name}</span>
                        {best && <span className="shrink-0 text-[11px]" title="الأكثر مبيعاً">🔥</span>}
                      </div>
                      <div className="text-[10.5px] font-medium text-slate-500 truncate">
                        {item.priceOnRequest
                          ? 'السعر عند التأكيد'
                          : (item.options || [])
                              .filter((o) => (o.group || 'size') === 'size')
                              .map((o) => `${o.label}: ${money(o.price)}`)
                              .join(' • ')}
                      </div>
                    </div>

                    <Toggle on={item.available !== false} onChange={() => toggleAvailable(item)} />

                    <button
                      type="button"
                      onClick={() => {
                        setErr('')
                        setWarn('')
                        setEditing({
                          ...item,
                          image: img,
                          bestSeller: isItemBestSeller(item),
                          imageSize: item.imageSize || 'normal',
                          options: (item.options || []).map((o) => ({ ...o })),
                        })
                      }}
                      className="h-8 w-8 shrink-0 grid place-items-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-800 transition-colors"
                      aria-label="تعديل"
                      title="تعديل"
                    >
                      <Pencil size={14} strokeWidth={2.2} />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      className="h-8 w-8 shrink-0 grid place-items-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-colors"
                      aria-label="حذف"
                      title="حذف"
                    >
                      <Trash2 size={14} strokeWidth={2.2} />
                    </button>
                  </div>
                )
              })}
              {!c.items.length && <div className="text-[11px] text-slate-400 py-1">لا توجد أصناف في هذا القسم.</div>}
            </div>
          </div>
        ))}
      </div>

      {editing && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end md:items-center justify-center"
          style={{ height: 'var(--visual-height, 100dvh)' }}
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full md:max-w-lg bg-white text-slate-900 border-t md:border border-slate-200 rounded-t-3xl md:rounded-3xl p-4 overflow-y-auto sheet-in shadow-xl"
            style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display gold-text text-lg">{editing.id ? 'تعديل صنف' : 'صنف جديد'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-500 hover:text-slate-900 p-1" aria-label="إغلاق">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2.5">
              <ImagePicker
                label="صورة الصنف"
                value={editing.image || ''}
                onChange={(url) => setEditing((prev) => (prev ? { ...prev, image: url } : prev))}
                hint="ارفع صورة للصنف ليتم حفظها وظهورها على جميع الأجهزة."
              />
              <SizePicker
                value={editing.imageSize}
                onChange={(v) => setEditing((prev) => (prev ? { ...prev, imageSize: v } : prev))}
              />
              <input className="field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="اسم الصنف" />
              <input className="field" value={editing.desc || ''} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} placeholder="وصف قصير (اختياري)" />
              <input className="field" value={editing.badge || ''} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} placeholder="شارة الصنف (اختياري) — مثل: الأكثر مبيعاً" />
              <select className="field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
              </select>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="text-[12px] font-bold text-slate-800">متوفر في المنيو</span>
                <Toggle on={editing.available !== false} onChange={() => setEditing({ ...editing, available: editing.available === false })} />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50/70 px-3 py-2">
                <div>
                  <span className="text-[12px] font-bold text-amber-900">🔥 الأكثر مبيعاً</span>
                  <div className="text-[10px] text-amber-800/80">يُظهر شارة «الأكثر مبيعاً 🔥» على الصنف في المنيو</div>
                </div>
                <Toggle
                  on={!!editing.bestSeller}
                  onChange={() => {
                    const nextBest = !editing.bestSeller
                    const currentBadge = String(editing.badge || '').trim()
                    const nextBadge = nextBest
                      ? BEST_SELLER_BADGE
                      : (currentBadge.includes('الأكثر مبيع') || currentBadge.includes('الأفضل مبيع') ? '' : currentBadge)
                    setEditing({ ...editing, bestSeller: nextBest, badge: nextBadge })
                  }}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <div>
                  <span className="text-[12px] font-bold text-slate-800">السعر عند التأكيد</span>
                  <div className="text-[10px] text-slate-500">للأصناف التي يحدد سعرها عند التواصل</div>
                </div>
                <Toggle on={!!editing.priceOnRequest} onChange={() => setEditing({ ...editing, priceOnRequest: !editing.priceOnRequest })} />
              </div>

              {!(editing.options || []).some((o) => String(o.label || '').trim()) && (
                <input
                  className="field"
                  value={editing.basePrice ?? ''}
                  inputMode="decimal"
                  onChange={(e) => setEditing({ ...editing, basePrice: e.target.value })}
                  placeholder="سعر الصنف بالريال (إن لم يكن له أحجام وخيارات)"
                />
              )}

              <div>
                <div className="text-[11.5px] font-bold text-slate-700 mb-1">الخيارات والأسعار</div>
                <div className="text-[10px] text-slate-500 mb-1.5 leading-relaxed">
                  «الحجم» يحدد سعر الطبق، «اختيار» مثل نوع الرز، «إضافة» تُضاف للسعر ويقدر العميل يختار أكثر من واحدة.
                </div>
                <div className="space-y-1.5">
                  {(editing.options || []).map((o, i) => (
                    <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-2 space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          className="field flex-[2.2] min-w-0 text-[12.5px]"
                          value={o.label}
                          onChange={(e) => {
                            const next = [...editing.options]
                            next[i] = { ...o, label: e.target.value }
                            setEditing({ ...editing, options: next })
                          }}
                          placeholder="اسم الخيار (حجم، كوب، نص حبة…)"
                        />
                        <input
                          className="field flex-1 min-w-[4.25rem] max-w-[5.5rem] text-center text-[12.5px]"
                          value={o.price}
                          inputMode="decimal"
                          onChange={(e) => {
                            const next = [...editing.options]
                            next[i] = { ...o, price: e.target.value }
                            setEditing({ ...editing, options: next })
                          }}
                          placeholder="السعر"
                        />
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, options: editing.options.filter((_, idx) => idx !== i) })}
                          className="shrink-0 text-rose-600 hover:text-rose-700 px-1"
                          aria-label="حذف الخيار"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="flex gap-1">
                        {OPTION_GROUPS.map((g) => {
                          const active = (o.group || 'size') === g.key
                          return (
                            <button
                              key={g.key}
                              type="button"
                              onClick={() => {
                                const next = [...editing.options]
                                next[i] = { ...o, group: g.key }
                                setEditing({ ...editing, options: next })
                              }}
                              className={`flex-1 rounded-lg border py-1 text-[10.5px] font-bold transition ${
                                active ? 'border-amber-500 bg-amber-100 text-amber-900' : 'border-slate-200 bg-white text-slate-600'
                              }`}
                            >
                              {g.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, options: [...(editing.options || []), { id: `o${Date.now().toString(36)}`, label: '', price: '', group: 'size' }] })}
                  className="btn-ghost w-full py-2 mt-1.5 text-[12px] font-bold flex items-center justify-center gap-1.5"
                >
                  <Plus size={13} /> إضافة خيار
                </button>
              </div>

              <input
                className="field"
                value={editing.sort ?? 0}
                inputMode="numeric"
                onChange={(e) => setEditing({ ...editing, sort: e.target.value })}
                placeholder="ترتيب الظهور داخل القسم"
              />
            </div>

            {err && <p className="mt-2 text-[11.5px] font-bold text-rose-700">{err}</p>}

            <button type="button" onClick={save} disabled={saving} className="btn-gold w-full py-3 mt-3 text-[14px] flex items-center justify-center gap-2">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} حفظ الصنف
            </button>
          </div>
        </div>,
        shell,
      )}
    </div>
  )
                                     }
