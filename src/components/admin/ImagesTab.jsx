import { useEffect, useMemo, useState } from 'react'
import { Check, Image as ImageIcon, Sparkles, UtensilsCrossed, Loader2, LayoutGrid, Frame, RotateCcw, ArrowDown } from 'lucide-react'
import { useLiveShared } from '../../lib/useLive'
import { useSettings } from '../../hooks/useSite'
import { BRAND, CATEGORIES, customLogo } from '../../constants'
import ImagePicker from '../ImagePicker'
import LogoMark from '../LogoMark'

const LOCAL_SETTINGS_KEY = 'khayala_local_settings_v1'
const LOCAL_BANNERS_KEY = 'khayala_local_banners_v1'
const LOCAL_MENU_KEY = 'khayala_local_menu_v1'

const KHAYALA_BASE_ITEMS = [
  { id: 'chicken-biryani', category: 'chicken', name: 'دجاج برياني', sort: 1, available: true, image: '' },
  { id: 'chicken-dawood-basha', category: 'chicken', name: 'داود باشا بالدجاج', sort: 2, available: true, image: '' },
  { id: 'chicken-curry', category: 'chicken', name: 'دجاج كاري', sort: 3, available: true, image: '' },
  { id: 'indian-chicken-kofta', category: 'chicken', name: 'كفتة دجاج هندي', sort: 4, available: true, image: '' },
  { id: 'chicken-charcoal', category: 'chicken', name: 'دجاج على الفحم', sort: 5, available: true, image: '' },
  { id: 'chicken-mathbi', category: 'chicken', name: 'دجاج مظبي', sort: 6, available: true, image: '' },
  { id: 'chicken-shawayah', category: 'chicken', name: 'دجاج شواية', sort: 7, available: true, image: '' },
  { id: 'chicken-madghout', category: 'chicken', name: 'دجاج مضغوط', sort: 8, available: true, image: '' },
  { id: 'meat-mandi', category: 'meat', name: 'لحم مندي', sort: 1, available: true, image: '' },
  { id: 'grill-chicken-kebab', category: 'grills', name: 'كباب دجاج', sort: 1, available: true, image: '' },
  { id: 'grill-meat-kebab', category: 'grills', name: 'كباب لحم', sort: 2, available: true, image: '' },
  { id: 'khayala-special-grills', category: 'grills', name: 'مشويات الخيالة المميزة', sort: 3, available: true, image: '' },
  { id: 'salad-arabic', category: 'salads', name: 'سلطة عربي', sort: 1, available: true, image: '' },
  { id: 'salad-spicy', category: 'salads', name: 'سلطة حارة', sort: 2, available: true, image: '' },
  { id: 'salad-cabbage', category: 'salads', name: 'سلطة ملفوف', sort: 3, available: true, image: '' },
  { id: 'salad-fattoush', category: 'salads', name: 'سلطة فتوش', sort: 4, available: true, image: '' },
  { id: 'salad-arugula', category: 'salads', name: 'سلطة جرجير', sort: 5, available: true, image: '' },
  { id: 'salad-russian', category: 'salads', name: 'سلطة روسي', sort: 6, available: true, image: '' },
  { id: 'salad-greek', category: 'salads', name: 'سلطة يوناني', sort: 7, available: true, image: '' },
  { id: 'salad-corn', category: 'salads', name: 'سلطة ذرة', sort: 8, available: true, image: '' },
  { id: 'mezze-tahini', category: 'salads', name: 'طحينة', sort: 9, available: true, image: '' },
  { id: 'mezze-cucumber-yogurt', category: 'salads', name: 'خيار باللبن', sort: 10, available: true, image: '' },
  { id: 'mezze-tabbouleh', category: 'salads', name: 'تبولة', sort: 11, available: true, image: '' },
  { id: 'mezze-baba-ghanoush', category: 'salads', name: 'بابا غنوج', sort: 12, available: true, image: '' },
  { id: 'mezze-moutabal-muhammara', category: 'salads', name: 'متبل محمرة', sort: 13, available: true, image: '' },
  { id: 'mezze-hummus', category: 'salads', name: 'حمص', sort: 14, available: true, image: '' },
  { id: 'mezze-mixed', category: 'salads', name: 'مقبلات مشكل', sort: 15, available: true, image: '' },
  { id: 'mezze-grape-leaves', category: 'salads', name: 'ورق عنب', sort: 16, available: true, image: '' },
  { id: 'mezze-kibbeh', category: 'salads', name: 'كبة', sort: 17, available: true, image: '' },
  { id: 'mezze-spring-roll', category: 'salads', name: 'اسبرنج رول', sort: 18, available: true, image: '' },
  { id: 'mezze-samosa', category: 'salads', name: 'سمبوسة', sort: 19, available: true, image: '' },
  { id: 'dessert-kunafa-cream', category: 'desserts', name: 'كنافة بالقشطة', sort: 1, available: true, image: '' },
  { id: 'dessert-om-ali', category: 'desserts', name: 'أم علي', sort: 2, available: true, image: '' },
  { id: 'dessert-mahalabia', category: 'desserts', name: 'مهلبية', sort: 3, available: true, image: '' },
  { id: 'dessert-jelly', category: 'desserts', name: 'جلي', sort: 4, available: true, image: '' },
  { id: 'dessert-creme-caramel', category: 'desserts', name: 'كريم كراميل', sort: 5, available: true, image: '' },
  { id: 'dessert-custard', category: 'desserts', name: 'كاستر', sort: 6, available: true, image: '' },
  { id: 'dessert-tiramisu', category: 'desserts', name: 'تيراميسو', sort: 7, available: true, image: '' },
  { id: 'dessert-mango-pudding', category: 'desserts', name: 'بودينج مانجو', sort: 8, available: true, image: '' },
  { id: 'dessert-chocolate-pudding', category: 'desserts', name: 'بودينج شوكولاتة', sort: 9, available: true, image: '' },
  { id: 'drink-pepsi', category: 'drinks', name: 'بيبسي', sort: 1, available: true, image: '' },
  { id: 'drink-7up', category: 'drinks', name: 'سفن أب', sort: 2, available: true, image: '' },
  { id: 'drink-citrus', category: 'drinks', name: 'حمضيات', sort: 3, available: true, image: '' },
  { id: 'drink-mirinda-orange', category: 'drinks', name: 'ميراندا برتقال', sort: 4, available: true, image: '' },
  { id: 'drink-dew', category: 'drinks', name: 'ديو', sort: 5, available: true, image: '' },
  { id: 'drink-almara-laban', category: 'drinks', name: 'لبن المراعي', sort: 6, available: true, image: '' },
  { id: 'drink-almara-yogurt', category: 'drinks', name: 'زبادي المراعي', sort: 7, available: true, image: '' },
  { id: 'drink-water', category: 'drinks', name: 'ماء', sort: 8, available: true, image: '' },
]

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

function readLocalSettings() {
  try {
    const raw = localStorage.getItem(LOCAL_SETTINGS_KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeLocalSettingsPatch(patch) {
  try {
    const current = readLocalSettings()
    const next = {
      ...current,
      ...patch,
      ...(patch?.categoryImages
        ? { categoryImages: { ...(current.categoryImages || {}), ...patch.categoryImages } }
        : {}),
    }
    localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(next))
    return next
  } catch {
    return patch
  }
}

export default function ImagesTab() {
  const { settings } = useSettings()
  const { data: bannersData } = useLiveShared('banners')
  const { data: menuData } = useLiveShared('menu')

  const [localSettings, setLocalSettings] = useState(() => readLocalSettings())
  const [localBanners, setLocalBanners] = useState(() => readLocalList(LOCAL_BANNERS_KEY))
  const [localMenu, setLocalMenu] = useState(() => readLocalList(LOCAL_MENU_KEY))

  const [saving, setSaving] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [coverDark, setCoverDark] = useState(null)

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === LOCAL_SETTINGS_KEY) setLocalSettings(readLocalSettings())
      if (e.key === LOCAL_BANNERS_KEY) setLocalBanners(readLocalList(LOCAL_BANNERS_KEY))
      if (e.key === LOCAL_MENU_KEY) setLocalMenu(readLocalList(LOCAL_MENU_KEY))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const mergedSettings = useMemo(() => {
    const rawCats = {
      ...((settings && settings.categoryImages) || {}),
      ...((localSettings && localSettings.categoryImages) || {}),
    }
    const cleanCats = {}
    for (const [k, v] of Object.entries(rawCats)) {
      const cleanUrl = sanitizeImageUrl(v)
      if (cleanUrl) cleanCats[k] = cleanUrl
    }

    return {
      ...(settings || {}),
      ...localSettings,
      logo: sanitizeImageUrl(localSettings?.logo ?? settings?.logo),
      coverImage: sanitizeImageUrl(localSettings?.coverImage ?? settings?.coverImage),
      categoryImages: cleanCats,
    }
  }, [settings, localSettings])

  const logoUrl = sanitizeImageUrl(customLogo(mergedSettings))
  const coverDarkValue = coverDark ?? Number(mergedSettings?.coverOpacity ?? 32)
  const coverPosition = mergedSettings?.coverPosition || 'center'
  const coverGradient = mergedSettings?.coverGradient !== false

  const banners = useMemo(() => {
    const remoteList = Array.isArray(bannersData) ? bannersData.filter(Boolean) : []
    const map = new Map()
    for (const r of remoteList) {
      if (r?.id) map.set(String(r.id), { ...r, image: sanitizeImageUrl(r.image) })
    }
    for (const loc of localBanners) {
      if (loc?.id) {
        const prev = map.get(String(loc.id))
        const cleanLocImg = sanitizeImageUrl(loc.image) || sanitizeImageUrl(prev?.image)
        map.set(String(loc.id), prev ? { ...prev, ...loc, image: cleanLocImg } : { ...loc, image: cleanLocImg })
      }
    }
    return Array.from(map.values()).sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0))
  }, [bannersData, localBanners])

  const mergedMenu = useMemo(() => {
    const remoteById = new Map()
    const localById = new Map()

    if (Array.isArray(menuData)) {
      for (const r of menuData) {
        if (r?.id) remoteById.set(String(r.id).trim(), r)
      }
    }
    for (const loc of localMenu) {
      if (loc?.id) localById.set(String(loc.id).trim(), loc)
    }

    return KHAYALA_BASE_ITEMS.map((baseItem) => {
      const key = String(baseItem.id).trim()
      const rem = remoteById.get(key)
      const loc = localById.get(key)
      const resolvedImage =
        sanitizeImageUrl(loc?.image) ||
        sanitizeImageUrl(rem?.image) ||
        sanitizeImageUrl(baseItem.image)
      return {
        ...baseItem,
        image: resolvedImage,
        available: loc?.available ?? rem?.available ?? baseItem.available,
      }
    })
  }, [menuData, localMenu])

  const grouped = useMemo(() => {
    return CATEGORIES.map((c) => ({
      ...c,
      items: mergedMenu
        .filter((r) => r.category === c.key)
        .sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0)),
    })).filter((c) => c.items.length)
  }, [mergedMenu])

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 2500) }

  const saveSetting = async (field, value, key) => {
    setErr('')
    setSaving(key)
    try {
      const nextLocal = writeLocalSettingsPatch({ [field]: value })
      setLocalSettings(nextLocal)
      flash('تم حفظ الإعدادات محليًا للخيالة')
    } finally {
      setSaving('')
    }
  }

  const saveSettingsImage = async (field, url, key) => {
    setErr('')
    setSaving(key)
    try {
      const clean = sanitizeImageUrl(url)
      const nextLocal = writeLocalSettingsPatch({ [field]: clean })
      setLocalSettings(nextLocal)
      flash('تم تحديث الصورة محليًا للخيالة')
    } finally {
      setSaving('')
    }
  }

  const saveCategoryImage = async (key, url) => {
    setErr('')
    setSaving(`cat-${key}`)
    try {
      const nextCats = { ...(mergedSettings?.categoryImages || {}) }
      const clean = sanitizeImageUrl(url)
      if (clean) nextCats[key] = clean
      else delete nextCats[key]

      const nextLocal = writeLocalSettingsPatch({ categoryImages: nextCats })
      setLocalSettings(nextLocal)
      flash('تم تحديث صورة القسم محليًا للخيالة')
    } finally {
      setSaving('')
    }
  }

  const saveImage = async (coll, id, url, key) => {
    setErr('')
    setSaving(key)
    try {
      const clean = sanitizeImageUrl(url)

      if (coll === 'banners') {
        const target = banners.find((b) => String(b.id) === String(id))
        if (target) {
          const updated = { ...target, image: clean }
          const exists = localBanners.some((x) => String(x.id) === String(id))
          const nextList = exists
            ? localBanners.map((x) => (String(x.id) === String(id) ? updated : x))
            : [...localBanners, updated]
          writeLocalList(LOCAL_BANNERS_KEY, nextList)
          setLocalBanners(nextList)
        }
      } else if (coll === 'menu') {
        const target = mergedMenu.find((m) => String(m.id) === String(id))
        if (target) {
          const updated = { ...target, image: clean }
          const exists = localMenu.some((x) => String(x.id) === String(id))
          const nextList = exists
            ? localMenu.map((x) => (String(x.id) === String(id) ? updated : x))
            : [...localMenu, updated]
          writeLocalList(LOCAL_MENU_KEY, nextList)
          setLocalMenu(nextList)
        }
      }

      flash('تم تحديث الصورة محليًا للخيالة')
    } finally {
      setSaving('')
    }
  }

  return (
    <div className="space-y-3">
      {err && <div className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-[12px] font-bold text-rose-800">{err}</div>}
      {msg && <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-[12px] font-bold text-emerald-800 flex items-center gap-1.5"><Check size={13} /> {msg}</div>}

      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] font-medium text-slate-700 leading-relaxed flex items-start gap-1.5 shadow-2xs">
        <ImageIcon size={14} className="text-slate-800 mt-[2px] shrink-0" />
        <span>
          ارفع الصور من معرض جهازك أو من الكاميرا مباشرة، أو الصق رابط صورة — التغييرات تُحفظ وتظهر فورًا دون المساس بقاعدة البيانات.
        </span>
      </div>

      {/* الشعار */}
      <div className="panel p-3 bg-white border border-slate-200">
        <div className="text-[12.5px] font-extrabold text-slate-900 mb-2 flex items-center gap-1.5">
          <Sparkles size={14} className="text-amber-600" /> شعار {BRAND.shortName}
          {saving === 'logo' && <Loader2 size={12} className="animate-spin text-slate-800" />}
        </div>
        <div className="flex items-center gap-3">
          <div className="h-16 w-16 shrink-0 grid place-items-center">
            {logoUrl
              ? <img src={logoUrl} alt="" className="h-16 w-16 rounded-full object-cover border border-slate-200" onError={(e) => { e.currentTarget.style.display = 'none' }} />
              : <LogoMark className="h-16 w-16" />}
          </div>
          <div className="flex-1 min-w-0">
            <ImagePicker
              value={logoUrl}
              onChange={(url) => saveSettingsImage('logo', url, 'logo')}
              square
              hint="يظهر في أعلى التطبيق وفي الصفحة الرئيسية — يفضل صورة مربعة."
            />
            {logoUrl && (
              <button
                type="button"
                onClick={() => saveSettingsImage('logo', '', 'logo')}
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-slate-900"
              >
                <RotateCcw size={12} /> الرجوع إلى الشعار الافتراضي
              </button>
            )}
          </div>
        </div>
      </div>

      {/* صورة الغلاف */}
      <div className="panel p-3 bg-white border border-slate-200">
        <div className="text-[12.5px] font-extrabold text-slate-900 mb-2 flex items-center gap-1.5">
          <ImageIcon size={14} className="text-amber-600" /> صورة خلفية الواجهة
          {saving === 'cover' && <Loader2 size={12} className="animate-spin text-slate-800" />}
        </div>
        <ImagePicker
          value={mergedSettings?.coverImage || ''}
          onChange={(url) => saveSettingsImage('coverImage', url, 'cover')}
          hint="خلفية أعلى الصفحة الرئيسية — صورة عريضة لأطباق المطعم أو الديكور."
        />

        <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-slate-800">
            <Frame size={13} className="text-slate-700" /> تأطير الصورة وتعتيمها
          </div>

          <div>
            <div className="text-[11px] font-bold text-slate-600 mb-1">الجزء الذي يظهر من الصورة</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { key: 'top', label: 'أعلى' },
                { key: 'center', label: 'وسط' },
                { key: 'bottom', label: 'أسفل' },
              ].map((o) => (
                <button
                  type="button"
                  key={o.key}
                  onClick={() => saveSetting('coverPosition', o.key, 'coverPosition')}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-extrabold transition-colors ${
                    coverPosition === o.key
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-2">
            <button
              type="button"
              onClick={() => saveSetting('coverGradient', !coverGradient, 'coverGradient')}
              disabled={saving === 'coverGradient'}
              className="w-full flex items-center justify-between gap-2 text-right"
              aria-pressed={coverGradient}
            >
              <span className="flex items-start gap-1.5">
                <ArrowDown size={13} className="text-slate-700 mt-[2px] shrink-0" />
                <span>
                  <span className="block text-[11.5px] font-extrabold text-slate-900">تدرج التعتيم من الأعلى إلى الأسفل</span>
                  <span className="block text-[10.5px] text-slate-500 leading-relaxed mt-0.5">
                    أعلى الصورة يبقى واضحًا، والتعتيم يتزايد تدريجيًا خلف النصوص والأزرار فقط.
                  </span>
                </span>
              </span>
              <span
                className={`shrink-0 h-5 w-9 rounded-full border transition-colors relative ${
                  coverGradient ? 'border-slate-900 bg-slate-900' : 'border-slate-300 bg-slate-200'
                }`}
              >
                <span
                  className={`absolute top-[2px] h-3.5 w-3.5 rounded-full bg-white transition-all ${
                    coverGradient ? 'right-[2px]' : 'right-[18px]'
                  }`}
                />
              </span>
            </button>
            {saving === 'coverGradient' && (
              <div className="mt-1 flex items-center gap-1 text-[10.5px] font-bold text-slate-700">
                <Loader2 size={11} className="animate-spin" /> جارٍ الحفظ...
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold text-slate-600">{coverGradient ? 'أقصى شدّة تعتيم (أسفل الواجهة)' : 'شدّة التعتيم'}</span>
              <span className="text-[11px] font-extrabold text-slate-900">{coverDarkValue}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={coverDarkValue}
              onChange={(e) => setCoverDark(Number(e.target.value))}
              className="w-full accent-slate-900"
              aria-label="شدّة تعتيم خلفية الواجهة"
            />
            {coverDark !== null && coverDark !== Number(mergedSettings?.coverOpacity ?? 32) && (
              <button
                type="button"
                onClick={async () => { await saveSetting('coverOpacity', coverDark, 'coverOpacity'); setCoverDark(null) }}
                disabled={saving === 'coverOpacity'}
                className="btn-gold w-full py-2 mt-1.5 text-[12px] flex items-center justify-center gap-1.5"
              >
                {saving === 'coverOpacity' ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />} حفظ التعتيم
              </button>
            )}
          </div>
        </div>
      </div>

      {/* صور الأقسام الستة */}
      <div className="panel p-3 bg-white border border-slate-200">
        <div className="text-[12.5px] font-extrabold text-slate-900 mb-1 flex items-center gap-1.5">
          <LayoutGrid size={14} className="text-amber-600" /> صور الأقسام الستة
        </div>
        <p className="mb-2 text-[11px] text-slate-600 leading-relaxed">
          صورة القسم تظهر لكل صنف لا توجد له صورة خاصة به.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {CATEGORIES.map((cat) => (
            <div key={cat.key} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[12px] font-extrabold truncate text-slate-900">{cat.name}</span>
                {saving === `cat-${cat.key}` && <Loader2 size={12} className="animate-spin text-slate-800 shrink-0" />}
              </div>
              <ImagePicker
                value={mergedSettings?.categoryImages?.[cat.key] || ''}
                onChange={(url) => saveCategoryImage(cat.key, url)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* شرائح العروض */}
      <div className="panel p-3 bg-white border border-slate-200">
        <div className="text-[12.5px] font-extrabold text-slate-900 mb-2 flex items-center gap-1.5">
          <Sparkles size={14} className="text-amber-600" /> صور شرائح العروض ({banners.length})
        </div>
        <div className="space-y-2.5">
          {banners.map((b) => (
            <div key={b.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className={`text-[12px] font-extrabold truncate ${b.active === false ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{b.title}</span>
                {saving === `banner-${b.id}` && <Loader2 size={12} className="animate-spin text-slate-800 shrink-0" />}
              </div>
              <ImagePicker
                value={b.image || ''}
                onChange={(url) => saveImage('banners', b.id, url, `banner-${b.id}`)}
              />
            </div>
          ))}
          {!banners.length && <div className="text-[11px] font-semibold text-slate-500">لا توجد شرائح — أضفها من تبويب العروض.</div>}
        </div>
      </div>

      {/* صور الأصناف */}
      {grouped.map((cat) => (
        <div key={cat.key} className="panel p-3 bg-white border border-slate-200">
          <div className="text-[12.5px] font-extrabold text-slate-900 mb-2 flex items-center gap-1.5">
            <UtensilsCrossed size={14} className="text-amber-600" /> {cat.name} ({cat.items.length})
          </div>
          <div className="space-y-2">
            {cat.items.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className={`text-[12px] font-extrabold truncate ${item.available === false ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{item.name}</span>
                  {saving === `menu-${item.id}` && <Loader2 size={12} className="animate-spin text-slate-800 shrink-0" />}
                </div>
                <ImagePicker
                  value={item.image || ''}
                  onChange={(url) => saveImage('menu', item.id, url, `menu-${item.id}`)}
                  square
                  hint={item.image ? undefined : 'بدون صورة خاصة — ارفع صورة لهذا الصنف ليتم حفظها.'}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
      }
