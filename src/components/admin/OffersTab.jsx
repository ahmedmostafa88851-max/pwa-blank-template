import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Plus, Pencil, Trash2, X, Loader2, Check, Tag, Sparkles } from 'lucide-react'
import { useBanners, useCoupons } from '../../hooks/useSite'
import { BRAND, money } from '../../constants'
import ImagePicker from '../ImagePicker'

const LOCAL_BANNERS_KEY = 'khayala_local_banners_v1'
const DELETED_BANNERS_KEY = 'khayala_deleted_banners_v1'
const LOCAL_COUPONS_KEY = 'khayala_local_coupons_v1'
const DELETED_COUPONS_KEY = 'khayala_deleted_coupons_v1'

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

function sanitizeImageUrl(url) {
  const clean = typeof url === 'string' ? url.trim() : ''
  if (!clean || isStaleLegacyValue(clean)) return ''
  return clean
}

function readLocalList(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

function writeLocalList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    // تجاهل أخطاء التخزين المحلي
  }
}

function Toggle({ on, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`h-6 w-11 rounded-full border transition-colors relative shrink-0 ${
        on ? 'bg-slate-900 border-slate-900' : 'bg-slate-200 border-slate-300'
      }`}
      aria-label="تفعيل"
    >
      <span
        className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow-xs transition-all ${
          on ? 'left-[2px]' : 'right-[2px]'
        }`}
      />
    </button>
  )
}

const BANNER_TYPES = [
  { key: 'buffet', label: 'بوفيه (يفتح نموذج الاستفسار)' },
  { key: 'royal', label: 'سفر ملكية (يفتح نموذج الاستفسار)' },
  { key: 'menu', label: 'المنيو (يعود للرئيسية)' },
]

export default function OffersTab() {
  const { allBanners, banners: activeBanners } = useBanners()
  const { coupons: baseCoupons } = useCoupons()

  const [localBanners, setLocalBanners] = useState(() => readLocalList(LOCAL_BANNERS_KEY))
  const [deletedBannerIds, setDeletedBannerIds] = useState(() => readLocalList(DELETED_BANNERS_KEY).map(String))
  const [localCoupons, setLocalCoupons] = useState(() => readLocalList(LOCAL_COUPONS_KEY))
  const [deletedCouponIds, setDeletedCouponIds] = useState(() => readLocalList(DELETED_COUPONS_KEY).map(String))

  const [draft, setDraft] = useState(null)
  const [kind, setKind] = useState('banner')
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const sync = () => {
      setLocalBanners(readLocalList(LOCAL_BANNERS_KEY))
      setDeletedBannerIds(readLocalList(DELETED_BANNERS_KEY).map(String))
      setLocalCoupons(readLocalList(LOCAL_COUPONS_KEY))
      setDeletedCouponIds(readLocalList(DELETED_COUPONS_KEY).map(String))
    }
    const onStorage = (e) => {
      if (
        !e || !e.key ||
        [LOCAL_BANNERS_KEY, DELETED_BANNERS_KEY, LOCAL_COUPONS_KEY, DELETED_COUPONS_KEY].includes(e.key)
      ) {
        sync()
      }
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', sync)
    }
  }, [])

  const banners = useMemo(() => {
    const sourceList = Array.isArray(allBanners) ? allBanners : (Array.isArray(activeBanners) ? activeBanners : [])
    const deletedSet = new Set(deletedBannerIds.map(String))
    const map = new Map()
    for (const r of sourceList) {
      if (r?.id != null && !deletedSet.has(String(r.id))) {
        map.set(String(r.id), { ...r, image: sanitizeImageUrl(r.image) })
      }
    }
    for (const loc of localBanners) {
      if (loc?.id != null && !deletedSet.has(String(loc.id))) {
        const key = String(loc.id)
        const prev = map.get(key)
        const cleanLocImg = sanitizeImageUrl(loc.image) || sanitizeImageUrl(prev?.image)
        map.set(key, prev ? { ...prev, ...loc, image: cleanLocImg } : { ...loc, image: cleanLocImg })
      }
    }
    return Array.from(map.values()).sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0))
  }, [allBanners, activeBanners, localBanners, deletedBannerIds])

  const coupons = useMemo(() => {
    const sourceList = Array.isArray(baseCoupons) ? baseCoupons : []
    const deletedSet = new Set(deletedCouponIds.map(String))
    const map = new Map()
    for (const r of sourceList) {
      if (r?.id != null && !deletedSet.has(String(r.id)) && !isStaleLegacyValue(r.code) && !isStaleLegacyValue(r.id)) {
        map.set(String(r.id), r)
      }
    }
    for (const loc of localCoupons) {
      if (loc?.id != null && !deletedSet.has(String(loc.id)) && !isStaleLegacyValue(loc.code)) {
        const key = String(loc.id)
        const prev = map.get(key)
        map.set(key, prev ? { ...prev, ...loc } : loc)
      }
    }
    return Array.from(map.values())
  }, [baseCoupons, localCoupons, deletedCouponIds])

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000) }

  const save = async () => {
    if (!draft) return
    setErr('')
    setSaving(true)
    try {
      if (kind === 'banner') {
        const bannerId = draft.id || `banner_${Date.now().toString(36)}`
        const rawImg = String(draft.image || '').trim()
        if (rawImg.startsWith('blob:')) {
          throw new Error('الرابط مؤقت (blob:) — انتظر اكتمال رفع الصورة أو استخدم رابطاً دائماً')
        }
        const cleanImg = sanitizeImageUrl(rawImg)

        const payload = {
          id: bannerId,
          title: String(draft.title || '').trim(),
          subtitle: String(draft.subtitle || '').trim(),
          cta: String(draft.cta || '').trim(),
          type: draft.type || 'buffet',
          image: cleanImg,
          overlay: Number(draft.overlay ?? 42),
          sort: Number(draft.sort) || 0,
          active: draft.active !== false,
        }
        if (!payload.title) throw new Error('اكتب عنوان الشريحة')

        const exists = localBanners.some((x) => String(x.id) === String(bannerId))
        const updated = exists
          ? localBanners.map((x) => (String(x.id) === String(bannerId) ? { ...x, ...payload } : x))
          : [...localBanners, payload]
        writeLocalList(LOCAL_BANNERS_KEY, updated)
        setLocalBanners(updated)

        const nextDeleted = deletedBannerIds.filter((x) => String(x) !== String(bannerId))
        writeLocalList(DELETED_BANNERS_KEY, nextDeleted)
        setDeletedBannerIds(nextDeleted)
      } else {
        const couponId = draft.id || `coupon_${Date.now().toString(36)}`
        const cleanCode = String(draft.code || '').trim().toUpperCase()
        if (!cleanCode) throw new Error('اكتب كود الخصم')
        if (isStaleLegacyValue(cleanCode)) throw new Error('اكتب كود خصم خاص بالخيالة مثل KHAYALA10')

        const payload = {
          id: couponId,
          code: cleanCode,
          type: draft.type || 'percent',
          value: Number(draft.value) || 0,
          desc: String(draft.desc || '').trim(),
          active: draft.active !== false,
        }

        const exists = localCoupons.some((x) => String(x.id) === String(couponId))
        const updated = exists
          ? localCoupons.map((x) => (String(x.id) === String(couponId) ? { ...x, ...payload } : x))
          : [...localCoupons, payload]
        writeLocalList(LOCAL_COUPONS_KEY, updated)
        setLocalCoupons(updated)

        const nextDeleted = deletedCouponIds.filter((x) => String(x) !== String(couponId))
        writeLocalList(DELETED_COUPONS_KEY, nextDeleted)
        setDeletedCouponIds(nextDeleted)
      }
      setDraft(null)
      flash(`تم الحفظ في واجهة ${BRAND.shortName} دون المساس بقاعدة البيانات`)
    } catch (e) {
      setErr(e?.message || 'تعذر الحفظ')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (coll, row, label) => {
    if (!window.confirm(`حذف "${label}"؟`)) return
    setErr('')
    const idStr = String(row.id)
    if (coll === 'banners') {
      const filtered = localBanners.filter((x) => String(x.id) !== idStr)
      writeLocalList(LOCAL_BANNERS_KEY, filtered)
      setLocalBanners(filtered)

      const nextDeleted = Array.from(new Set([...deletedBannerIds, idStr]))
      writeLocalList(DELETED_BANNERS_KEY, nextDeleted)
      setDeletedBannerIds(nextDeleted)
    } else {
      const filtered = localCoupons.filter((x) => String(x.id) !== idStr)
      writeLocalList(LOCAL_COUPONS_KEY, filtered)
      setLocalCoupons(filtered)

      const nextDeleted = Array.from(new Set([...deletedCouponIds, idStr]))
      writeLocalList(DELETED_COUPONS_KEY, nextDeleted)
      setDeletedCouponIds(nextDeleted)
    }
    flash('تم الحذف من واجهة الخيالة')
  }

  const shell = document.getElementById('app-shell') || document.body

  return (
    <div className="space-y-4">
      {err && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-[12px] font-bold text-rose-800">
          {err}
        </div>
      )}
      {msg && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-[12px] font-bold text-emerald-800 flex items-center gap-1.5">
          <Check size={13} /> {msg}
        </div>
      )}

      {/* الشرائح */}
      <div className="panel p-3.5 bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[13px] font-extrabold text-slate-900 flex items-center gap-1.5">
            <Sparkles size={15} className="text-amber-600" /> شرائح العروض والباقات — {BRAND.shortName}
          </div>
          <button
            type="button"
            onClick={() => {
              setKind('banner')
              setErr('')
              setDraft({ title: '', subtitle: '', cta: 'احجز الآن', type: 'buffet', image: '', overlay: 42, sort: banners.length + 1, active: true })
            }}
            className="btn-gold px-3 py-1.5 text-[11.5px] font-extrabold flex items-center gap-1"
          >
            <Plus size={13} /> شريحة جديدة
          </button>
        </div>

        <div className="space-y-2">
          {banners.map((b) => {
            const img = sanitizeImageUrl(b.image)
            return (
              <div key={b.id} className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                <div className="h-10 w-16 shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-white grid place-items-center">
                  {img
                    ? <img src={img} alt="" className="h-full w-full object-cover" />
                    : <span className="text-[10px] font-bold text-slate-400">بدون صورة</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-[12.5px] font-extrabold truncate ${b.active === false ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {b.title}
                  </div>
                  <div className="text-[11px] text-slate-600 truncate">{b.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => { setKind('banner'); setErr(''); setDraft({ ...b, image: img }) }}
                  className="rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:border-slate-300 p-1.5"
                  aria-label="تعديل"
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => remove('banners', b, b.title)}
                  className="rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 p-1.5"
                  aria-label="حذف"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
          })}
          {!banners.length && (
            <div className="text-[12px] font-semibold text-slate-500 py-2 text-center">
              لا توجد شرائح عروض حالياً.
            </div>
          )}
        </div>
      </div>

      {/* أكواد الخصم */}
      <div className="panel p-3.5 bg-white border border-slate-200 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div className="text-[13px] font-extrabold text-slate-900 flex items-center gap-1.5">
            <Tag size={15} className="text-amber-600" /> أكواد الخصم — {BRAND.shortName}
          </div>
          <button
            type="button"
            onClick={() => {
              setKind('coupon')
              setErr('')
              setDraft({ code: '', type: 'percent', value: 10, desc: '', active: true })
            }}
            className="btn-gold px-3 py-1.5 text-[11.5px] font-extrabold flex items-center gap-1"
          >
            <Plus size={13} /> كود جديد
          </button>
        </div>

        <div className="space-y-2">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div className="flex-1 min-w-0">
                <div className={`text-[13px] font-extrabold ${c.active === false ? 'text-slate-400 line-through' : 'text-slate-900'}`} dir="ltr">
                  {c.code}
                </div>
                <div className="text-[11px] font-semibold text-slate-600">
                  {c.type === 'percent' ? `خصم ${c.value}%` : `خصم ${money(c.value)}`}
                  {c.desc ? ` • ${c.desc}` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setKind('coupon'); setErr(''); setDraft({ ...c }) }}
                className="rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-slate-900 hover:border-slate-300 p-1.5"
                aria-label="تعديل"
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={() => remove('coupons', c, c.code)}
                className="rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 p-1.5"
                aria-label="حذف"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {!coupons.length && (
            <div className="text-[12px] font-semibold text-slate-500 py-2 text-center">
              لا توجد أكواد خصم حالياً.
            </div>
          )}
        </div>
      </div>

      {/* نافذة إضافة / تعديل */}
      {draft && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end md:items-center justify-center"
          style={{ height: 'var(--visual-height, 100dvh)' }}
          onClick={() => setDraft(null)}
        >
          <div
            className="w-full md:max-w-lg bg-white border-t md:border border-slate-200 rounded-t-3xl md:rounded-3xl p-4 md:p-5 overflow-y-auto shadow-xl sheet-in text-slate-900"
            style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h3 className="font-display gold-text text-lg font-extrabold">
                {kind === 'banner' ? (draft.id ? 'تعديل الشريحة' : 'شريحة جديدة') : (draft.id ? 'تعديل الكود' : 'كود خصم جديد')}
              </h3>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            {kind === 'banner' ? (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">عنوان الشريحة</label>
                  <input
                    className="field text-slate-900"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    placeholder="اكتب عنوان الشريحة"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">الوصف المختصر</label>
                  <textarea
                    className="field text-slate-900"
                    rows={2}
                    value={draft.subtitle || ''}
                    onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                    placeholder="سطر وصفي مختصر (يفضل أقل من 40 حرفًا)"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">نص الزر</label>
                  <input
                    className="field text-slate-900"
                    value={draft.cta || ''}
                    onChange={(e) => setDraft({ ...draft, cta: e.target.value })}
                    placeholder="مثال: احجز الآن"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">وجهة الزر</label>
                  <select
                    className="field text-slate-900"
                    value={draft.type || 'buffet'}
                    onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                  >
                    {BANNER_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                  </select>
                </div>

                <ImagePicker
                  label="صورة الشريحة"
                  value={draft.image || ''}
                  onChange={(url) => setDraft({ ...draft, image: url })}
                  hint="صورة عريضة (يفضل 1600×800) — ارفعها من جهازك أو الصق رابطها."
                />

                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11.5px] font-extrabold text-slate-800">تعتيم خلف النص فقط</span>
                    <span className="text-[11.5px] font-extrabold text-slate-900">{Number(draft.overlay ?? 42)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="85"
                    step="5"
                    value={Number(draft.overlay ?? 42)}
                    onChange={(e) => setDraft({ ...draft, overlay: Number(e.target.value) })}
                    className="w-full accent-slate-900"
                    aria-label="تعتيم خلف نص الشريحة"
                  />
                  <p className="text-[10.5px] text-slate-500 mt-1 leading-relaxed">
                    0% = الصورة مكشوفة تمامًا — زد الرقم لو احتجت قراءة أوضح فوق صورة فاتحة.
                  </p>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">الترتيب</label>
                  <input
                    className="field text-slate-900"
                    value={draft.sort ?? 1}
                    inputMode="numeric"
                    onChange={(e) => setDraft({ ...draft, sort: e.target.value })}
                    placeholder="1"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="text-[12px] font-extrabold text-slate-800">ظاهرة في التطبيق</span>
                  <Toggle on={draft.active !== false} onChange={() => setDraft({ ...draft, active: draft.active === false })} />
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">كود الخصم</label>
                  <input
                    className="field text-slate-900 font-bold"
                    value={draft.code || ''}
                    onChange={(e) => setDraft({ ...draft, code: e.target.value.toUpperCase() })}
                    placeholder="مثال: KHAYALA10"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">نوع الخصم</label>
                  <select
                    className="field text-slate-900"
                    value={draft.type || 'percent'}
                    onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                  >
                    <option value="percent">نسبة مئوية %</option>
                    <option value="amount">مبلغ ثابت ر.س</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">قيمة الخصم</label>
                  <input
                    className="field text-slate-900"
                    value={draft.value ?? ''}
                    inputMode="decimal"
                    onChange={(e) => setDraft({ ...draft, value: e.target.value })}
                    placeholder="مثال: 10"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">وصف الخصم للعميل</label>
                  <input
                    className="field text-slate-900"
                    value={draft.desc || ''}
                    onChange={(e) => setDraft({ ...draft, desc: e.target.value })}
                    placeholder="وصف يظهر للعميل (اختياري)"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <span className="text-[12px] font-extrabold text-slate-800">الكود مفعّل</span>
                  <Toggle on={draft.active !== false} onChange={() => setDraft({ ...draft, active: draft.active === false })} />
                </div>
              </div>
            )}

            {err && <p className="mt-2 text-[11.5px] font-bold text-rose-700">{err}</p>}

            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="btn-gold w-full py-3 mt-4 text-[14px] font-extrabold flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} حفظ
            </button>
          </div>
        </div>,
        shell,
      )}
    </div>
  )
}
