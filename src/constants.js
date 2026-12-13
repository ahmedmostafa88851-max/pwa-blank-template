// ثوابت مطاعم ومطابخ الخيالة: الأقسام، حالات الطلب، أدوات التنسيق

export const BRAND = {
  name: 'مطاعم ومطابخ الخيالة',
  shortName: 'الخيالة',
  tagline: 'أصل الضيافة وعنوان الكرم في تبوك',
  // ضع مسار الشعار المفرغ داخل مجلد public مثلاً: '/khayala-logo.png'
  logo: '/khayala-logo.png',
  address: 'طريق الملك عبدالعزيز، الروضة، تبوك 47711، المملكة العربية السعودية',
  city: 'تبوك',
  district: 'الروضة',
  street: 'طريق الملك عبدالعزيز',
  email: 'info@alkhayala-ksa.com',
  website: 'alkhayala-ksa.com',
  workingHours: '11:00 ص – 02:00 ص',
  workingDays: 'مفتوح جميع أيام الأسبوع',
}

// شعار قديم اختياري للتجاهل عند وجود شعار مخصص أحدث
export const LEGACY_LOGO = ''

// صورة الشعار المرفوعة فعليًا (تستخدم شعار الإعدادات أو شعار الخيالة المعتمد)
export function customLogo(settings) {
  const url = String(settings?.logo || BRAND.logo || '').trim()
  if (!url || url === LEGACY_LOGO) return ''
  return url
}

export const WHATSAPP_NUMBERS = ['966581776979']
export const PHONE_NUMBERS = ['+966581776979', '554057141']

export const CATEGORIES = [
  {
    key: 'chicken',
    name: 'الدجاج',
    hint: 'أطباق دجاج مميزة، مندي، مظبي، شواية، مضغوط، وفحم',
    icon: 'flame',
    note: 'الأكثر مبيعًا ومميز: دجاج برياني، وداد باشا بالدجاج، دجاج كاري، وكفتة دجاج هندي',
    image: '',
  },
  {
    key: 'meat',
    name: 'اللحوم',
    hint: 'لحم مندي وولائم طازجة',
    icon: 'sparkles',
    image: '',
  },
  {
    key: 'grills',
    name: 'المشويات',
    hint: 'كباب دجاج، كباب لحم، ومشويات الخيالة المميزة',
    icon: 'grid',
    image: '',
  },
  {
    key: 'salads',
    name: 'السلطات والمقبلات',
    hint: 'سلطات متنوعة، مقبلات باردة وساخنة',
    icon: 'layers',
    image: '',
  },
  {
    key: 'desserts',
    name: 'الحلويات',
    hint: 'حلويات شرقية وغربية وبودينج',
    icon: 'sparkles',
    image: '',
  },
  {
    key: 'drinks',
    name: 'العصائر',
    hint: 'مشروبات غازية، لبن، زبادي، ومياه باردة',
    icon: 'grid',
    image: '',
  },
]

export const CATEGORY_IMAGES = {
  chicken: [],
  meat: [],
  grills: [],
  salads: [],
  desserts: [],
  drinks: [],
}

export const IMAGE_CREDITS = []

export const CHICKEN_BASE_SIZES = [
  { id: 'half_serving', label: 'نصف حبة / نفر', note: '', price: 0, group: 'size' },
  { id: 'full_serving', label: 'حبة كاملة / صحن كبير', note: '', price: 0, group: 'size' },
  { id: 'half_carcass', label: 'نصف ذبيحة', note: '', price: 0, group: 'size' },
  { id: 'full_carcass', label: 'ذبيحة كاملة', note: '', price: 0, group: 'size' },
]

export const RICE_CHOICES = [
  { id: 'rice_kabsa', label: 'رز كبسة', note: '', price: 0, group: 'choice' },
  { id: 'rice_mandi', label: 'رز مندي', note: '', price: 0, group: 'choice' },
  { id: 'rice_bukhari', label: 'رز بخاري', note: '', price: 0, group: 'choice' },
]

export const NO_RICE_CHOICE = {
  id: 'choice_none', label: 'بدون رز', note: '', price: 0, group: 'choice',
}

export const SIDE_EXTRAS = [
  { id: 'extra_tahini', label: 'طحينة', price: 0 },
  { id: 'extra_garlic', label: 'ثومية', price: 0 },
  { id: 'extra_salad', label: 'سلطة خضراء / حارة', price: 0 },
  { id: 'extra_dakkous', label: 'دقوس', price: 0 },
]

export const SIDE_EXTRAS_BY_CATEGORY = {
  chicken: ['extra_tahini', 'extra_garlic', 'extra_salad', 'extra_dakkous'],
  meat: ['extra_salad', 'extra_dakkous'],
  grills: ['extra_tahini', 'extra_garlic', 'extra_salad'],
  salads: [],
  desserts: [],
  drinks: [],
}

export const SIDE_EXTRAS_CATEGORIES = Object.keys(SIDE_EXTRAS_BY_CATEGORY)

export const NO_ADDONS_CATEGORIES = ['salads', 'desserts', 'drinks']

export const SAVORY_EXTRA_WORDS = ['طحينة', 'ثومية', 'دقوس']

export const NO_SAVORY_ADDONS_CATEGORIES = []

export const FREE_RICE_CATEGORIES = ['chicken', 'meat']

export function sideExtrasFor(category) {
  const ids = SIDE_EXTRAS_BY_CATEGORY[category]
  if (!ids || !ids.length) return []
  return SIDE_EXTRAS.filter((e) => ids.includes(e.id))
}

export function isSavoryExtra(opt) {
  const t = `${opt?.label || ''} ${opt?.id || ''}`
  return SAVORY_EXTRA_WORDS.some((w) => w && t.includes(w))
}

export function visibleExtraOptions(category, options) {
  const list = options || []
  if (NO_ADDONS_CATEGORIES.includes(category)) return []
  if (NO_SAVORY_ADDONS_CATEGORIES.includes(category)) return list.filter((o) => !isSavoryExtra(o))
  return list
}

export const STATUSES = [
  { key: 'جديد', label: 'جديد', chip: 'bg-amber-400/15 text-amber-700 border-amber-400/40', dot: 'bg-amber-500' },
  { key: 'مقبول', label: 'مقبول', chip: 'bg-sky-400/15 text-sky-700 border-sky-400/40', dot: 'bg-sky-500' },
  { key: 'قيد التحضير', label: 'قيد التحضير', chip: 'bg-orange-400/15 text-orange-700 border-orange-400/40', dot: 'bg-orange-500' },
  { key: 'مع المندوب', label: 'مع المندوب', chip: 'bg-violet-400/15 text-violet-700 border-violet-400/40', dot: 'bg-violet-500' },
  { key: 'مكتمل', label: 'مكتمل', chip: 'bg-emerald-400/15 text-emerald-700 border-emerald-400/40', dot: 'bg-emerald-500' },
  { key: 'ملغي', label: 'ملغي', chip: 'bg-rose-400/15 text-rose-700 border-rose-400/40', dot: 'bg-rose-500' },
]

export const STATUS_STEPS = ['جديد', 'مقبول', 'قيد التحضير', 'مع المندوب', 'مكتمل']

export const ORDER_TYPE_LABEL = {
  delivery: 'توصيل',
  pickup: 'استلام',
}

export const PAYMENT_LABEL = {
  cash: 'الدفع نقداً',
  card: 'الدفع إلكترونياً / بالبطاقة',
}

export function statusMeta(key) {
  return STATUSES.find((s) => s.key === key) || STATUSES[0]
}

export function money(n) {
  const v = Number(n) || 0
  const txt = Number.isInteger(v) ? String(v) : v.toFixed(2)
  return `${txt} ر.س`
}

export function optionPrice(opt) {
  return Number(opt?.price) || 0
}

const SHORT_SIZE_LABEL = {
  'نصف حبة / نفر': 'نفر',
  'حبة كاملة / صحن كبير': 'كبير',
  'نصف ذبيحة': 'نصف ذبيحة',
  'ذبيحة كاملة': 'ذبيحة كاملة',
}

export function itemPriceLabel(item) {
  if (item?.priceOnRequest) return 'السعر عند التأكيد'
  const all = item?.options || []
  const opts = all.filter((o) => (o.group || 'size') === 'size')
  if (!opts.length) return money(0)
  if (opts.length === 1) return money(opts[0].price)
  return opts.map((o) => `${SHORT_SIZE_LABEL[o.label] || o.label} ${money(o.price)}`).join(' • ')
}

export function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Intl.DateTimeFormat('ar-SA-u-nu-latn', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return ''
  }
}

export function orderView(raw) {
  const o = raw || {}
  const customer = o.customer || {}
  const address = o.address || {}
  const items = Array.isArray(o.items) ? o.items : []
  const customerName = customer.name || o.customerName || ''
  const customerPhone = customer.phone || o.customerPhone || ''
  const district = address.district || o.district || o.neighborhood || ''
  const street = address.street || o.street || ''
  return {
    ...o,
    orderNo: o.orderNo || o.orderNumber || '',
    items,
    customerName,
    customerPhone,
    district,
    street,
    addressText: [district, street].filter(Boolean).join(' — '),
    paymentLabel: o.paymentLabel || PAYMENT_LABEL[o.payment] || o.paymentMethod || '',
    amount: Number(o.total ?? o.totalAmount ?? 0) || 0,
  }
}

export function orderItemsSummary(items) {
  return (items || [])
    .map((it) => `${it.name}${it.optionLabel ? ` (${it.optionLabel})` : ''} × ${it.qty}`)
    .join(' • ')
}

export function buildOrderMessage(order, settings) {
  const brandName = BRAND.name || settings?.restaurantName || settings?.brandName
  const lines = []
  lines.push(`*طلب جديد من ${brandName}*`)
  lines.push(`رقم الطلب: ${order.orderNo}`)
  lines.push(`نوع الطلب: ${ORDER_TYPE_LABEL[order.orderType] || order.orderType}`)
  lines.push('')
  lines.push('*العناصر:*')
  ;(order.items || []).forEach((it) => {
    const lineTotal = (Number(it.price) || 0) * (Number(it.qty) || 0)
    const nameParts = [it.name]
    if (it.optionLabel) nameParts.push(`(${it.optionLabel})`)
    lines.push(`- ${nameParts.join(' ')} × ${it.qty} = ${money(lineTotal)}${it.price === 0 ? ' (السعر عند التأكيد)' : ''}`)
    if (it.notes) lines.push(`   ملاحظات: ${it.notes}`)
  })
  lines.push('')
  lines.push(`المجموع: ${money(order.subtotal)}`)
  if (order.discount) lines.push(`الخصم${order.couponCode ? ` (${order.couponCode})` : ''}: -${money(order.discount)}`)
  if (order.orderType === 'delivery') lines.push(`رسوم التوصيل: ${money(order.deliveryFee)}`)
  lines.push(`*الإجمالي: ${money(order.total)}*`)
  lines.push(`طريقة الدفع: ${PAYMENT_LABEL[order.payment] || order.payment}`)
  lines.push('')
  lines.push(`الاسم: ${order.customer?.name || ''}`)
  lines.push(`الجوال: ${order.customer?.phone || ''}`)
  if (order.orderType === 'delivery') {
    lines.push(`الحي: ${order.address?.district || ''}`)
    lines.push(`الشارع / المبنى: ${order.address?.street || ''}`)
  }
  if (order.location?.link) lines.push(`موقع العميل: ${order.location.link}`)
  if (order.notes) lines.push(`ملاحظات عامة: ${order.notes}`)
  return lines.join('\n')
}
