import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Minus, Plus, Trash2, Tag, ShoppingBag, ArrowLeft, Check, X, Package, AlertCircle,
} from 'lucide-react'
import { money } from '../constants'
import { useCart } from '../hooks/useCart'
import { useCoupons, findCoupon, useSettings } from '../hooks/useSite'
import SmartImage from '../components/SmartImage'
import CheckoutStepper from '../components/CheckoutStepper'

function CartThumb({ image, name }) {
  const [failed, setFailed] = useState(false)
  const clean = typeof image === 'string' ? image.trim() : ''

  return (
    <div className="h-14 w-14 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0 grid place-items-center">
      {clean && !failed ? (
        <SmartImage
          src={clean}
          alt={name || ''}
          onAllFailed={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package size={20} className="text-slate-400" />
      )}
    </div>
  )
}

export default function Cart() {
  const navigate = useNavigate()
  const { items, subtotal, discount, coupon, total, count, setQty, remove, setCoupon } = useCart()
  const { coupons } = useCoupons()
  const { settings } = useSettings()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState(false)

  const minOrder = Number(settings?.minOrder) || 0
  const hasPriceOnRequest = items.some((it) => it.priceOnRequest || !(Number(it.price) > 0))
  const belowMin = minOrder > 0 && !hasPriceOnRequest && subtotal < minOrder

  const apply = (e) => {
    if (e) e.preventDefault()
    if (!code.trim()) return
    const found = findCoupon(coupons, code)
    if (!found) {
      setErr(true)
      setMsg('كود الخصم غير صحيح أو غير مفعّل')
      return
    }
    setErr(false)
    setCoupon({
      code: String(found.code).toUpperCase(),
      type: found.type || 'percent',
      value: Number(found.value) || 0,
    })
    setMsg(`تم تطبيق خصم ${found.type === 'percent' ? `${found.value}%` : money(found.value)}`)
    setCode('')
  }

  if (!items.length) {
    return (
      <div className="max-w-2xl mx-auto w-full px-4 pt-16 pb-28 text-center">
        <div className="mx-auto h-20 w-20 grid place-items-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-2xs">
          <ShoppingBag size={32} />
        </div>
        <h1 className="font-display gold-text text-2xl mt-4">سلتك فارغة</h1>
        <p className="text-[13px] text-slate-500 mt-1.5">ابدأ باستعراض العناصر واختر ما يناسبك.</p>
        <Link to="/" className="btn-gold inline-flex items-center gap-2 px-5 py-3 mt-5 text-[14px]">
          استعراض العناصر <ArrowLeft size={16} />
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto w-full px-3 md:px-6 pt-4 pb-28 md:pb-12">
      <div className="flex items-center justify-between mb-3">
        <h1 className="font-display gold-text text-2xl">سلة الطلبات</h1>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11.5px] font-bold text-slate-800">
          {count} عنصر
        </span>
      </div>

      <div className="mb-3">
        <CheckoutStepper orderType="delivery" currentStep={1} />
      </div>

      <div className="space-y-2">
        {items.map((it) => (
          <div key={it.key} className="panel p-3">
            <div className="flex items-start gap-3">
              <CartThumb image={it.image} name={it.name} />
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-bold text-slate-900 leading-snug">
                  {it.name}
                  {it.optionLabel && (
                    <span className="text-slate-500 font-normal text-[12px]"> — {it.optionLabel}</span>
                  )}
                </div>
                {it.notes && <div className="text-[11px] text-slate-500 mt-0.5">ملاحظات: {it.notes}</div>}
                <div className="text-[12.5px] text-slate-900 font-extrabold mt-1">
                  {it.price > 0 ? money(it.price * it.qty) : 'السعر عند التأكيد'}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setQty(it.key, it.qty - 1)}
                    className="h-7 w-7 grid place-items-center rounded-md text-slate-700 hover:bg-slate-200/70"
                    aria-label="تقليل"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-6 text-center text-[13px] font-extrabold text-slate-900 tabular-nums">{it.qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(it.key, it.qty + 1)}
                    className="h-7 w-7 grid place-items-center rounded-md text-slate-700 hover:bg-slate-200/70"
                    aria-label="زيادة"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(it.key)}
                  className="text-[11px] text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 font-medium"
                >
                  <Trash2 size={12} /> حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* كود الخصم */}
      <div className="panel p-3 mt-3">
        <div className="flex items-center gap-1.5 mb-2 text-[12px] font-bold text-slate-700">
          <Tag size={14} className="text-slate-800" /> كود الخصم
        </div>
        {coupon ? (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-50 px-3 py-2">
            <div className="flex items-center gap-2 text-[13px] font-bold text-emerald-700">
              <Check size={15} /> {coupon.code} — خصم {coupon.type === 'percent' ? `${coupon.value}%` : money(coupon.value)}
            </div>
            <button
              type="button"
              onClick={() => { setCoupon(null); setMsg(''); setErr(false) }}
              className="text-slate-500 hover:text-slate-800"
              aria-label="إزالة"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <form onSubmit={apply} className="flex gap-2">
            <input
              className="field flex-1"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="اكتب الكود هنا"
            />
            <button
              type="submit"
              disabled={!code.trim()}
              className="btn-ghost px-4 text-[13px] font-bold disabled:opacity-45"
            >
              تطبيق
            </button>
          </form>
        )}
        {msg && <p className={`text-[11.5px] font-medium mt-1.5 ${err ? 'text-rose-600' : 'text-emerald-700'}`}>{msg}</p>}
      </div>

      {/* الإجماليات */}
      <div className="panel p-3.5 mt-3 space-y-1.5 text-[13px]">
        <div className="flex justify-between text-slate-600">
          <span>المجموع الفرعي</span>
          <span className="font-bold text-slate-900">{money(subtotal)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-emerald-700 font-bold">
            <span>الخصم</span>
            <span>-{money(discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-slate-500">
          <span>رسوم التوصيل</span>
          <span className="text-[12px]">تُحدد حسب طريقة الاستلام</span>
        </div>
        {settings?.deliveryNote && (
          <p className="text-[10.5px] text-slate-400">{settings.deliveryNote}</p>
        )}
        <div className="h-px bg-slate-200 my-1" />
        <div className="flex justify-between items-center">
          <span className="font-bold text-slate-900">الإجمالي التقديري</span>
          <span className="text-lg font-extrabold gold-text">{money(total)}</span>
        </div>
      </div>

      {belowMin && (
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-[12px] text-amber-900">
          <AlertCircle size={16} className="text-amber-700 shrink-0" />
          <span>
            الحد الأدنى للطلب هو <strong>{money(minOrder)}</strong> (متبقي {money(minOrder - subtotal)}).
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={() => navigate('/checkout')}
        disabled={belowMin}
        className="btn-gold w-full py-3.5 mt-3 text-[15px] disabled:opacity-50"
      >
        إتمام الطلب
      </button>
      <Link to="/" className="block text-center text-[12px] text-slate-500 mt-3 hover:text-slate-900">
        إضافة عناصر أخرى
      </Link>
    </div>
  )
}
