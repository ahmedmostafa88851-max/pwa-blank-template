// ثوابت القالب العامة: الأقسام، حالات الطلب، أدوات التنسيق

export const BRAND = {
  name: 'اسم المشروع',
  shortName: 'المشروع',
  tagline: 'وصف مختصر للنشاط أو الخدمات',
  // بدون صورة شعار مرفوعة: يظهر الشعار الافتراضي البسيط
  logo: '',
}

// شعار قديم اختياري للتجاهل عند وجود شعار مخصص أحدث
export const LEGACY_LOGO = ''

// صورة الشعار المرفوعة فعليًا (فارغة = استخدم الشعار الافتراضي)
export function customLogo(settings) {
  const url = String(settings?.logo || '').trim()
  if (!url || url === LEGACY_LOGO) return ''
  return url
}

export const WHATSAPP_NUMBERS = []
export const PHONE_NUMBERS = []

export const CATEGORIES = [
  {
    key: 'cat_1',
    name: 'القسم الأول',
    hint: 'وصف مختصر للقسم الأول',
    icon: 'grid',
    image: '',
  },
  {
    key: 'cat_2',
    name: 'القسم الثاني',
    hint: 'وصف مختصر للقسم الثاني',
    icon: 'layers',
    image: '',
  },
  {
    key: 'cat_3',
    name: 'القسم الثالث',
    hint: 'وصف مختصر للقسم الثالث',
    icon: 'sparkles',
    note: '',
    image: '',
  },
]

export const CATEGORY_IMAGES = {
  cat_1: [],
  cat_2: [],
  cat_3: [],
}

export const IMAGE_CREDITS = []

export const CHICKEN_BASE_SIZES = [
  { id: 'size_1', label: 'الحجم الأساسي', note: '', price: 0, group: 'size' },
  { id: 'size_2', label: 'الحجم الكبير', note: '', price: 0, group: 'size' },
]

export const RICE_CHOICES = [
  { id: 'choice_1', label: 'خيار إضافي 1', note: '', price: 0, group: 'choice' },
  { id: 'choice_2', label: 'خيار إضافي 2', note: '', price: 0, group: 'choice' },
]

export const NO_RICE_CHOICE = {
  id: 'choice_none', label: 'بدون إضافة', note: '', price: 0, group: 'choice',
}

export const SIDE_EXTRAS = [
  { id: 'extra_1', label: 'إضافة جانبية 1', price: 0 },
  { id: 'extra_2', label: 'إضافة جانبية 2', price: 0 },
]

export const SIDE_EXTRAS_BY_CATEGORY = {
  cat_1: ['extra_1', 'extra_2'],
  cat_2: ['extra_1'],
  cat_3: [],
}

export const SIDE_EXTRAS_CATEGORIES = Object.keys(SIDE_EXTRAS_BY_CATEGORY)

export const NO_ADDONS_CATEGORIES = []

export const SAVORY_EXTRA_WORDS = []

export const NO_SAVORY_ADDONS_CATEGORIES = []

export const FREE_RICE_CATEGORIES = []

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

const SHORT_SIZE_LABEL = {}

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
  const brandName = settings?.restaurantName || settings?.brandName || BRAND.name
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
