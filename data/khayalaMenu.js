// data/khayalaMenu.js
const LOCAL_MENU_KEY = 'khayala_local_menu_v1'
const DELETED_MENU_KEY = 'khayala_deleted_menu_v1'
const SUPPORTED_IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp']

export function getImageCandidates(rawPath = '') {
  const clean = String(rawPath || '').trim()
  if (!clean) return []
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('data:')) {
    return [clean]
  }

  const normalized = clean.startsWith('/') ? clean : `/${clean}`
  const match = normalized.match(/^(.*)\.(png|jpg|jpeg|webp|gif)$/i)
  const baseWithoutExt = match ? match[1] : normalized
  const currentExt = match ? match[2].toLowerCase() : null

  const orderedExts = currentExt
    ? [currentExt, ...SUPPORTED_IMAGE_EXTS.filter((ext) => ext !== currentExt)]
    : SUPPORTED_IMAGE_EXTS

  return orderedExts.map((ext) => `${baseWithoutExt}.${ext}`)
}

export function resolveKhayalaImage(rawPath = '') {
  const candidates = getImageCandidates(rawPath)
  return candidates[0] || ''
}

export const KHAYALA_BASE_MENU = [
  // أولاً: قسم الدجاج (الأربعة الأكثر مبيعاً في أول المنيو)
  { id: 'chicken-biryani', category: 'chicken', name: 'دجاج برياني', desc: 'الأكثر مبيعاً — دجاج متبل على الطريقة الهندية مع أرز بسمتي معطر.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, options: [], sort: 1, image: '/khayala/biryani' },
  { id: 'chicken-dawood-basha', category: 'chicken', name: 'داود باشا بالدجاج', desc: 'الأكثر مبيعاً — قطع دجاج طرية مطهوة بصوص غني ومتبل.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, options: [], sort: 2, image: '/khayala/dawood' },
  { id: 'chicken-curry', category: 'chicken', name: 'دجاج كاري', desc: 'الأكثر مبيعاً — دجاج بالكاري الغني بالتوابل الشرقية المتوازنة.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, options: [], sort: 3, image: '/khayala/curry' },
  { id: 'indian-chicken-kofta', category: 'chicken', name: 'كفتة دجاج هندي', desc: 'الأكثر مبيعاً — كفتة دجاج متبلة بتوابل هندية في صوص ناعم.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, options: [], sort: 4, image: '/khayala/kofta' },
  { id: 'chicken-charcoal', category: 'chicken', name: 'دجاج على الفحم', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 5, image: '/khayala/faham' },
  { id: 'chicken-mathbi', category: 'chicken', name: 'دجاج مظبي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 6, image: '/khayala/mazby' },
  { id: 'chicken-shawayah', category: 'chicken', name: 'دجاج شواية', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 7, image: '' },
  { id: 'chicken-madghout', category: 'chicken', name: 'دجاج مضغوط', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 8, image: '' },

  // ثانياً: قسم اللحوم
  { id: 'meat-mandi', category: 'meat', name: 'لحم مندي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 1, image: '' },

  // ثالثاً: قسم المشويات
  { id: 'grill-chicken-kebab', category: 'grills', name: 'كباب دجاج', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 1, image: '' },
  { id: 'grill-meat-kebab', category: 'grills', name: 'كباب لحم', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 2, image: '' },
  { id: 'khayala-special-grills', category: 'grills', name: 'مشويات الخيالة المميزة', desc: '', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, options: [], sort: 3, image: '' },

  // رابعاً: قسم السلطات والمقبلات
  { id: 'salad-arabic', category: 'salads', name: 'سلطة عربي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 1, image: '' },
  { id: 'salad-spicy', category: 'salads', name: 'سلطة حارة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 2, image: '' },
  { id: 'salad-cabbage', category: 'salads', name: 'سلطة ملفوف', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 3, image: '' },
  { id: 'salad-fattoush', category: 'salads', name: 'سلطة فتوش', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 4, image: '' },
  { id: 'salad-arugula', category: 'salads', name: 'سلطة جرجير', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 5, image: '' },
  { id: 'salad-russian', category: 'salads', name: 'سلطة روسي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 6, image: '' },
  { id: 'salad-greek', category: 'salads', name: 'سلطة يوناني', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 7, image: '' },
  { id: 'salad-corn', category: 'salads', name: 'سلطة ذرة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 8, image: '' },
  { id: 'mezze-tahini', category: 'salads', name: 'طحينة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 9, image: '' },
  { id: 'mezze-cucumber-yogurt', category: 'salads', name: 'خيار باللبن', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 10, image: '' },
  { id: 'mezze-tabbouleh', category: 'salads', name: 'تبولة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 11, image: '' },
  { id: 'mezze-baba-ghanoush', category: 'salads', name: 'بابا غنوج', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 12, image: '' },
  { id: 'mezze-moutabal-muhammara', category: 'salads', name: 'متبل محمرة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 13, image: '' },
  { id: 'mezze-hummus', category: 'salads', name: 'حمص', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 14, image: '' },
  { id: 'mezze-mixed', category: 'salads', name: 'مقبلات مشكل', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 15, image: '' },
  { id: 'mezze-grape-leaves', category: 'salads', name: 'ورق عنب', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 16, image: '' },
  { id: 'mezze-kibbeh', category: 'salads', name: 'كبة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 17, image: '' },
  { id: 'mezze-spring-roll', category: 'salads', name: 'اسبرنج رول', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 18, image: '' },
  { id: 'mezze-samosa', category: 'salads', name: 'سمبوسة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 19, image: '' },

  // خامساً: قسم الحلويات
  { id: 'dessert-kunafa-cream', category: 'desserts', name: 'كنافة بالقشطة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 1, image: '' },
  { id: 'dessert-om-ali', category: 'desserts', name: 'أم علي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 2, image: '' },
  { id: 'dessert-mahalabia', category: 'desserts', name: 'مهلبية', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 3, image: '' },
  { id: 'dessert-jelly', category: 'desserts', name: 'جلي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 4, image: '' },
  { id: 'dessert-creme-caramel', category: 'desserts', name: 'كريم كراميل', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 5, image: '' },
  { id: 'dessert-custard', category: 'desserts', name: 'كاستر', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 6, image: '' },
  { id: 'dessert-tiramisu', category: 'desserts', name: 'تيراميسو', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 7, image: '' },
  { id: 'dessert-mango-pudding', category: 'desserts', name: 'بودينج مانجو', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 8, image: '' },
  { id: 'dessert-chocolate-pudding', category: 'desserts', name: 'بودينج شوكولاتة', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 9, image: '' },

  // سادساً: قسم العصائر
  { id: 'drink-pepsi', category: 'drinks', name: 'بيبسي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 1, image: '' },
  { id: 'drink-7up', category: 'drinks', name: 'سفن أب', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 2, image: '' },
  { id: 'drink-citrus', category: 'drinks', name: 'حمضيات', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 3, image: '' },
  { id: 'drink-mirinda-orange', category: 'drinks', name: 'ميراندا برتقال', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 4, image: '' },
  { id: 'drink-dew', category: 'drinks', name: 'ديو', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 5, image: '' },
  { id: 'drink-almara-laban', category: 'drinks', name: 'لبن المراعي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 6, image: '' },
  { id: 'drink-almara-yogurt', category: 'drinks', name: 'زبادي المراعي', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 7, image: '' },
  { id: 'drink-water', category: 'drinks', name: 'ماء', desc: '', badge: '', bestSeller: false, available: true, price: 0, options: [], sort: 8, image: '' },
]

function normalizeAnyImage(val) {
  if (!val || typeof val !== 'string') return ''
  return resolveKhayalaImage(val.trim())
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

export function buildMirroredMenu(_liveMenu = [], customLocalList = null, customDeletedList = null) {
  const localList = Array.isArray(customLocalList) ? customLocalList : readLocalList(LOCAL_MENU_KEY)
  const deletedList = Array.isArray(customDeletedList) ? customDeletedList : readLocalList(DELETED_MENU_KEY)
  const deletedSet = new Set(deletedList.map(String))

  const localById = new Map()
  for (const row of localList) {
    if (!row || row.id == null) continue
    localById.set(String(row.id).trim(), row)
  }

  const baseIds = new Set(KHAYALA_BASE_MENU.map((x) => String(x.id).trim()))
  const result = []

  KHAYALA_BASE_MENU.forEach((baseItem, index) => {
    const idKey = String(baseItem.id).trim()
    if (deletedSet.has(idKey)) return

    const locRow = localById.get(idKey)
    const baseSort = Number(baseItem.sort) || index + 1
    const locSort = Number(locRow?.sort)

    result.push({
      ...baseItem,
      name: String(locRow?.name || baseItem.name).trim(),
      category: String(locRow?.category || baseItem.category).trim(),
      image: locRow && 'image' in locRow ? normalizeAnyImage(locRow.image) : normalizeAnyImage(baseItem.image),
      available: locRow ? locRow.available !== false : true,
      price: locRow && 'price' in locRow ? (Number(locRow.price) || 0) : baseItem.price,
      priceOnRequest: Boolean(locRow?.priceOnRequest),
      imageSize: locRow?.imageSize || 'normal',
      options: Array.isArray(locRow?.options) ? locRow.options : [],
      bestSeller: locRow && 'bestSeller' in locRow ? Boolean(locRow.bestSeller) : Boolean(baseItem.bestSeller),
      badge: locRow && 'badge' in locRow ? (locRow.badge ?? '') : (baseItem.badge ?? ''),
      desc: locRow && 'desc' in locRow ? (locRow.desc ?? '') : (baseItem.desc ?? ''),
      sort: locSort > 0 ? locSort : baseSort,
      _baseOrder: index,
    })
  })

  localList.forEach((locRow, idx) => {
    const idKey = String(locRow?.id || '').trim()
    if (!idKey || baseIds.has(idKey) || deletedSet.has(idKey)) return
    const finalName = String(locRow.name || '').trim()
    if (!finalName) return

    result.push({
      ...locRow,
      id: idKey,
      name: finalName,
      category: String(locRow.category || 'chicken').trim(),
      image: normalizeAnyImage(locRow?.image),
      available: locRow.available !== false,
      price: Number(locRow?.price) || 0,
      options: Array.isArray(locRow?.options) ? locRow.options : [],
      sort: Number(locRow?.sort) || 99 + idx,
      _baseOrder: KHAYALA_BASE_MENU.length + idx,
    })
  })

  return result
   }
