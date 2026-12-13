import { useMemo, useState } from 'react'
import { Sparkles, Phone, MessageCircle, Loader2, Inbox, Archive, RefreshCw } from 'lucide-react'
import { useLiveShared } from '../../lib/useLive'
import { share } from '../../lib/share'
import { BRAND, formatDate } from '../../constants'

const NEW_ERA_TIMESTAMP = Date.parse('2026-12-13T00:00:00+03:00')

function hasLegacyBrandMark(val) {
  const clean = String(val || '').trim().toLowerCase()
  if (!clean) return false
  return (
    clean.includes('فخامة') ||
    clean.includes('فخامه') ||
    clean.includes('fakhama') ||
    clean.includes('alfakhamah')
  )
}

function bookingTimestamp(b) {
  const t = b?.createdAt ? Date.parse(b.createdAt) : NaN
  return Number.isFinite(t) ? t : 0
}

function isLegacyBooking(b) {
  if (hasLegacyBrandMark(JSON.stringify(b || {}))) return true
  const ts = bookingTimestamp(b)
  if (!ts) return true
  return ts < NEW_ERA_TIMESTAMP
}

function toIntl(phone) {
  const d = String(phone || '').replace(/\D/g, '')
  if (d.startsWith('966')) return d
  if (d.startsWith('0')) return `966${d.slice(1)}`
  if (d.length === 9) return `966${d}`
  return d
}

export default function BookingsTab() {
  const { data, loading, refetch } = useLiveShared('bookings', { order: '-createdAt', limit: 100 })
  const [showArchive, setShowArchive] = useState(false)

  const rows = useMemo(() => {
    const list = Array.isArray(data) ? data.filter(Boolean) : []
    const filtered = showArchive ? list : list.filter((b) => !isLegacyBooking(b))
    return [...filtered].sort((a, b) => bookingTimestamp(b) - bookingTimestamp(a))
  }, [data, showArchive])

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div className="text-[13px] font-bold text-white/70">
          استفسارات البوفيهات والسفر الملكية — {BRAND.shortName}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-white/70 hover:text-white"
          >
            <Archive size={12} />
            {showArchive ? 'إخفاء القديم' : 'الأرشيف القديم'}
          </button>
          <button
            type="button"
            onClick={() => typeof refetch === 'function' && refetch()}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] font-bold text-white/70 hover:text-white"
          >
            {loading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
            تحديث
          </button>
        </div>
      </div>

      {!loading && !rows.length && (
        <div className="panel p-8 text-center">
          <Inbox className="mx-auto text-primary/60" size={28} />
          <p className="text-[12.5px] text-white/45 mt-2">لا توجد استفسارات بعد.</p>
        </div>
      )}

      <div className="space-y-2">
        {rows.map((b) => (
          <div key={b.id} className="panel p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-[1px] text-[10px] font-bold text-primary">
                <Sparkles size={10} /> {b.kindLabel || b.kind}
              </span>
              <span className="text-[11.5px] font-bold text-white/75">{b.name}</span>
              <span className="text-[10px] text-white/30 mr-auto">{formatDate(b.createdAt)}</span>
            </div>
            <div className="text-[11.5px] text-white/45 space-y-0.5">
              {b.phone && <div dir="ltr" className="text-right">{b.phone}</div>}
              {b.guests && <div>عدد الضيوف: <span className="text-white/70">{b.guests}</span></div>}
              {b.eventDate && <div>التاريخ: <span className="text-white/70">{b.eventDate}</span></div>}
              {b.place && <div>الموقع: <span className="text-white/70">{b.place}</span></div>}
              {b.notes && <div>ملاحظات: <span className="text-white/70">{b.notes}</span></div>}
            </div>
            <div className="flex gap-1.5 mt-2">
              <a href={`tel:${b.phone}`} className="btn-ghost flex-1 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5">
                <Phone size={13} /> اتصال
              </a>
              <button
                type="button"
                onClick={() =>
                  share.whatsapp(
                    toIntl(b.phone),
                    `مرحبًا ${b.name || ''}، بخصوص استفسار ${b.kindLabel || 'المناسبات'} من ${BRAND.name}:`,
                  )
                }
                className="btn-ghost flex-1 py-2 text-[12px] font-bold flex items-center justify-center gap-1.5"
              >
                <MessageCircle size={13} /> واتساب
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
