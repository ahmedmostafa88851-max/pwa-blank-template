import { createPortal } from 'react-dom'
import { Phone, MessageCircle, X } from 'lucide-react'
import { share } from '../lib/share'

export default function ContactSheet({ open, onClose, settings }) {
  if (!open) return null
  const phones = settings?.phones || []
  const whatsapps = settings?.whatsapp || []
  const rows = phones.map((p, i) => ({ phone: p, wa: whatsapps[i] || whatsapps[0] }))

  const shell = document.getElementById('app-shell') || document.body

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end md:items-center justify-center"
      style={{ height: 'var(--visual-height, 100dvh)' }}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md bg-white text-slate-900 border-t md:border border-slate-200 rounded-t-3xl md:rounded-3xl p-5 sheet-in overflow-y-auto shadow-2xl"
        style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-display text-xl gold-text">تواصل معنا</h3>
          <button onClick={onClose} className="p-2 -mr-2 text-slate-500 hover:text-slate-900" aria-label="إغلاق">
            <X size={20} />
          </button>
        </div>
        <p className="text-[13px] text-slate-500 mb-4">اختر الرقم للاتصال أو التواصل عبر واتساب</p>

        <div className="space-y-2.5">
          {rows.map(({ phone, wa }, i) => (
            <div key={phone} className="panel p-3 flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-bold tracking-wide text-slate-900" dir="ltr">{phone}</div>
                <div className="text-[11px] text-slate-500">الرقم {i + 1}</div>
              </div>
              <a
                href={`tel:${phone}`}
                className="btn-ghost flex items-center gap-1.5 px-3 py-2 text-[13px] font-bold"
              >
                <Phone size={15} /> اتصال
              </a>
              <button
                onClick={() => share.whatsapp(wa, 'السلام عليكم، أرغب بالاستفسار.')}
                className="btn-gold flex items-center gap-1.5 px-3 py-2 text-[13px]"
              >
                <MessageCircle size={15} /> واتساب
              </button>
            </div>
          ))}
        </div>

        {settings?.address && (
          <p className="text-center text-[12px] text-slate-500 mt-4">{settings.address}</p>
        )}
      </div>
    </div>,
    shell,
  )
}
