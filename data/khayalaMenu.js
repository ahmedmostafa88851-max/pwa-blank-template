// data/khayalaMenu.js
const LOCAL_MENU_KEY = 'khayala_local_menu_v1'
const DELETED_MENU_KEY = 'khayala_deleted_menu_v1'

export const KHAYALA_BASE_MENU = [
  // أولاً: قسم الدجاج (الأربعة الأكثر مبيعاً في أول المنيو)
  { id: 'chicken-biryani', category: 'chicken', name: 'دجاج برياني', desc: 'الأكثر مبيعاً — دجاج متبل على الطريقة الهندية مع أرز بسمتي معطر.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, sort: 1, image: '' },
  { id: 'chicken-dawood-basha', category: 'chicken', name: 'داود باشا بالدجاج', desc: 'الأكثر مبيعاً — قطع دجاج طرية مطهوة بصوص غني ومتبل.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, sort: 2, image: '' },
  { id: 'chicken-curry', category: 'chicken', name: 'دجاج كاري', desc: 'الأكثر مبيعاً — دجاج بالكاري الغني بالتوابل الشرقية المتوازنة.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, sort: 3, image: '' },
  { id: 'indian-chicken-kofta', category: 'chicken', name: 'كفتة دجاج هندي', desc: 'الأكثر مبيعاً — كفتة دجاج متبلة بتوابل هندية في صوص ناعم.', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, sort: 4, image: '' },
  { id: 'chicken-charcoal', category: 'chicken', name: 'دجاج على الفحم', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 5, image: '' },
  { id: 'chicken-mathbi', category: 'chicken', name: 'دجاج مظبي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 6, image: '' },
  { id: 'chicken-shawayah', category: 'chicken', name: 'دجاج شواية', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 7, image: '' },
  { id: 'chicken-madghout', category: 'chicken', name: 'دجاج مضغوط', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 8, image: '' },

  // ثانياً: قسم اللحوم
  { id: 'meat-mandi', category: 'meat', name: 'لحم مندي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 1, image: '' },

  // ثالثاً: قسم المشويات
  { id: 'grill-chicken-kebab', category: 'grills', name: 'كباب دجاج', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 1, image: '' },
  { id: 'grill-meat-kebab', category: 'grills', name: 'كباب لحم', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 2, image: '' },
  { id: 'khayala-special-grills', category: 'grills', name: 'مشويات الخيالة المميزة', desc: '', badge: 'الأكثر مبيعاً', bestSeller: true, available: true, price: 0, sort: 3, image: '' },

  // رابعاً: قسم السلطات والمقبلات
  { id: 'salad-arabic', category: 'salads', name: 'سلطة عربي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 1, image: '' },
  { id: 'salad-spicy', category: 'salads', name: 'سلطة حارة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 2, image: '' },
  { id: 'salad-cabbage', category: 'salads', name: 'سلطة ملفوف', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 3, image: '' },
  { id: 'salad-fattoush', category: 'salads', name: 'سلطة فتوش', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 4, image: '' },
  { id: 'salad-arugula', category: 'salads', name: 'سلطة جرجير', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 5, image: '' },
  { id: 'salad-russian', category: 'salads', name: 'سلطة روسي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 6, image: '' },
  { id: 'salad-greek', category: 'salads', name: 'سلطة يوناني', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 7, image: '' },
  { id: 'salad-corn', category: 'salads', name: 'سلطة ذرة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 8, image: '' },
  { id: 'mezze-tahini', category: 'salads', name: 'طحينة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 9, image: '' },
  { id: 'mezze-cucumber-yogurt', category: 'salads', name: 'خيار باللبن', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 10, image: '' },
  { id: 'mezze-tabbouleh', category: 'salads', name: 'تبولة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 11, image: '' },
  { id: 'mezze-baba-ghanoush', category: 'salads', name: 'بابا غنوج', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 12, image: '' },
  { id: 'mezze-moutabal-muhammara', category: 'salads', name: 'متبل محمرة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 13, image: '' },
  { id: 'mezze-hummus', category: 'salads', name: 'حمص', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 14, image: '' },
  { id: 'mezze-mixed', category: 'salads', name: 'مقبلات مشكل', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 15, image: '' },
  { id: 'mezze-grape-leaves', category: 'salads', name: 'ورق عنب', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 16, image: '' },
  { id: 'mezze-kibbeh', category: 'salads', name: 'كبة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 17, image: '' },
  { id: 'mezze-spring-roll', category: 'salads', name: 'اسبرنج رول', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 18, image: '' },
  { id: 'mezze-samosa', category: 'salads', name: 'سمبوسة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 19, image: '' },

  // خامساً: قسم الحلويات
  { id: 'dessert-kunafa-cream', category: 'desserts', name: 'كنافة بالقشطة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 1, image: '' },
  { id: 'dessert-om-ali', category: 'desserts', name: 'أم علي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 2, image: '' },
  { id: 'dessert-mahalabia', category: 'desserts', name: 'مهلبية', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 3, image: '' },
  { id: 'dessert-jelly', category: 'desserts', name: 'جلي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 4, image: '' },
  { id: 'dessert-creme-caramel', category: 'desserts', name: 'كريم كراميل', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 5, image: '' },
  { id: 'dessert-custard', category: 'desserts', name: 'كاستر', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 6, image: '' },
  { id: 'dessert-tiramisu', category: 'desserts', name: 'تيراميسو', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 7, image: '' },
  { id: 'dessert-mango-pudding', category: 'desserts', name: 'بودينج مانجو', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 8, image: '' },
  { id: 'dessert-chocolate-pudding', category: 'desserts', name: 'بودينج شوكولاتة', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 9, image: '' },

  // سادساً: قسم العصائر
  { id: 'drink-pepsi', category: 'drinks', name: 'بيبسي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 1, image: '' },
  { id: 'drink-7up', category: 'drinks', name: 'سفن أب', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 2, image: '' },
  { id: 'drink-citrus', category: 'drinks', name: 'حمضيات', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 3, image: '' },
  { id: 'drink-mirinda-orange', category: 'drinks', name: 'ميراندا برتقال', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 4, image: '' },
  { id: 'drink-dew', category: 'drinks', name: 'ديو', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 5, image: '' },
  { id: 'drink-almara-laban', category: 'drinks', name: 'لبن المراعي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 6, image: '' },
  { id: 'drink-almara-yogurt', category: 'drinks', name: 'زبادي المراعي', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 7, image: '' },
  { id: 'drink-water', category: 'drinks', name: 'ماء', desc: '', badge: '', bestSeller: false, available: true, price: 0, sort: 8, image: '' },
]

function normalizeAnyImage(val) {
  if (!val || typeof val !== 'string') return ''
  return val.trim()
}

function normalizeNameKey(name = '') {
  return String(name || '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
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

export function buildMirroredMenu(liveMenu = [], customLocalList = null, customDeletedList = null) {
  const localList = Array.isArray(customLocalList) ? customLocalList : readLocalList(LOCAL_MENU_KEY)
  const deletedList = Array.isArray(customDeletedList) ? customDeletedList : readLocalList(DELETED_MENU_KEY)
  const deletedSet = new Set(deletedList.map(String))

  const liveArray = Array.isArray(liveMenu) ? liveMenu.filter(Boolean) : []
  const liveById = new Map()
  const liveByName = new Map()

  for (const row of liveArray) {
    if (!row || typeof row !== 'object') continue
    if (row.id != null) liveById.set(String(row.id).trim(), row)
    const nk = normalizeNameKey(row.name)
    if (nk && !liveByName.has(nk)) liveByName.set(nk, row)
  }

  const localById = new Map()
  for (const row of localList) {
    if (!row || row.id == null) continue
    localById.set(String(row.id).trim(), row)
  }

  const baseIds = new Set(KHAYALA_BASE_MENU.map((x) => String(x.id).trim()))
  const matchedLiveIds = new Set()
  const seenNames = new Set()
  const result = []

  // 1) بناء أصناف الخيالة الأساسية مع دمج بياناتها القديمة إن وجدت بالمعرف أو الاسم
  KHAYALA_BASE_MENU.forEach((baseItem, index) => {
    const idKey = String(baseItem.id).trim()
    if (deletedSet.has(idKey)) return

    const locRow = localById.get(idKey)
    const liveRow = liveById.get(idKey) || liveByName.get(normalizeNameKey(locRow?.name || baseItem.name))
    if (liveRow?.id != null) matchedLiveIds.add(String(liveRow.id).trim())

    const finalName = String(locRow?.name || baseItem.name).trim()
    const finalCat = String(locRow?.category || baseItem.category).trim()
    const nameKey = normalizeNameKey(finalName)
    if (nameKey) seenNames.add(nameKey)

    const resolvedImage =
      normalizeAnyImage(locRow?.image) ||
      normalizeAnyImage(liveRow?.image) ||
      normalizeAnyImage(baseItem.image)

    const baseSort = Number(baseItem.sort) || index + 1
    const locSort = Number(locRow?.sort)

    result.push({
      ...baseItem,
      name: finalName,
      category: finalCat,
      image: resolvedImage,
      available: locRow ? locRow.available !== false : true,
      price: locRow?.price ?? liveRow?.price ?? baseItem.price ?? 0,
      priceOnRequest: locRow?.priceOnRequest ?? liveRow?.priceOnRequest ?? false,
      imageSize: locRow?.imageSize || liveRow?.imageSize || 'normal',
      options: Array.isArray(locRow?.options) && locRow.options.length
        ? locRow.options
        : (Array.isArray(liveRow?.options) && liveRow.options.length ? liveRow.options : baseItem.options),
      bestSeller: locRow?.bestSeller ?? Boolean(baseItem.bestSeller),
      badge: locRow?.badge ?? baseItem.badge ?? '',
      desc: locRow?.desc ?? liveRow?.desc ?? baseItem.desc ?? '',
      sort: locSort > 0 ? locSort : baseSort,
      _baseOrder: index,
    })
  })

  // 2) ضم الأصناف القديمة القادمة من liveMenu التي لم تتطابق مع أصناف الخيالة الأساسية
  liveArray.forEach((liveRow, idx) => {
    if (!liveRow || typeof liveRow !== 'object') return
    const liveId = liveRow.id != null ? String(liveRow.id).trim() : ''
    if (!liveId || baseIds.has(liveId) || matchedLiveIds.has(liveId) || deletedSet.has(liveId)) return

    const locRow = localById.get(liveId)
    const finalName = String(locRow?.name || liveRow.name || '').trim()
    if (!finalName) return

    const nameKey = normalizeNameKey(finalName)
    if (nameKey && seenNames.has(nameKey)) return
    if (nameKey) seenNames.add(nameKey)

    const resolvedImage =
      normalizeAnyImage(locRow?.image) ||
      normalizeAnyImage(liveRow?.image)

    result.push({
      ...liveRow,
      ...(locRow || {}),
      id: liveId,
      name: finalName,
      category: String(locRow?.category || liveRow.category || 'chicken').trim(),
      image: resolvedImage,
      available: locRow ? locRow.available !== false : liveRow.available !== false,
      price: locRow?.price ?? liveRow?.price ?? 0,
      sort: Number(locRow?.sort) || Number(liveRow?.sort) || 50 + idx,
      _baseOrder: KHAYALA_BASE_MENU.length + idx,
    })
  })

  // 3) ضم أي أصناف جديدة أضافها المستخدم محلياً من لوحة الإدارة
  localList.forEach((locRow, idx) => {
    const idKey = String(locRow?.id || '').trim()
    if (!idKey || baseIds.has(idKey) || matchedLiveIds.has(idKey) || deletedSet.has(idKey)) return
    const finalName = String(locRow.name || '').trim()
    if (!finalName) return

    const nameKey = normalizeNameKey(finalName)
    if (nameKey && seenNames.has(nameKey)) return
    if (nameKey) seenNames.add(nameKey)

    result.push({
      ...locRow,
      id: idKey,
      name: finalName,
      category: String(locRow.category || 'chicken').trim(),
      image: normalizeAnyImage(locRow?.image),
      available: locRow.available !== false,
      sort: Number(locRow.sort) || 99 + idx,
      _baseOrder: KHAYALA_BASE_MENU.length + liveArray.length + idx,
    })
  })

  return result
   }
