// ItemCard.jsx
import { useEffect, useState } from 'react'
import { Plus, LayoutGrid } from 'lucide-react'
import { itemPriceLabel } from '../constants'
import ItemSheet from './ItemSheet'
import SmartImage from './SmartImage'

const SIZES = {
  normal: { box: 'h-28 sm:h-32', span: '' },
  large: { box: 'h-40 sm:h-48', span: '' },
  wide: { box: 'h-32 sm:h-40', span: 'col-span-2' },
}

const FIT = {
  normal: 'object-cover',
  large: 'object-cover',
  wide: 'object-cover',
}

function hasBestSellerBadge(item) {
  if (Boolean(item?.bestSeller)) return true
  const badgeText = String(item?.badge || '').trim()
  if (!badgeText || badgeText.includes('سعر عند التأكيد')) return false
  return badgeText.includes('🔥') || badgeText.includes('الأكثر مبيع') || badgeText.includes('الأفضل مبيع')
}

function isStaleLegacyImage(url) {
  const clean = String(url || '').trim().toLowerCase()
  if (!clean) return false
  return clean.includes('fakhama') || clean.includes('alfakhamah') || clean.includes('bay-alfakhamah')
}

export default function ItemCard({ item, image }) {
  const [open, setOpen] = useState(false)
  const [exhausted, setExhausted] = useState(false)

  const rawImage = typeof image === 'string' ? image.trim() : ''
  const cleanImage = isStaleLegacyImage(rawImage) ? '' : rawImage

  useEffect(() => {
    setExhausted(false)
  }, [cleanImage, item?.id])

  if (!item) return null

  const isUnavailable = item.available === false
  const showImage = Boolean(cleanImage) && !exhausted
  const sizeKey = SIZES[item?.imageSize] ? item.imageSize : 'normal'
  const size = SIZES[sizeKey]
  const isWide = sizeKey === 'wide'
  const showBestSeller = hasBestSellerBadge(item) && !isUnavailable

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!isUnavailable) setOpen(true)
        }}
        disabled={isUnavailable}
        aria-disabled={isUnavailable}
        aria-label={
          item.name
            ? `${item.name}${isUnavailable ? ' - غير متاح حالياً' : ''}`
            : 'عرض تفاصيل العنصر'
        }
        style={{ overflowAnchor: 'none' }}
        className={`group panel !bg-white border overflow-hidden text-right flex touch-pan-y ${size.span} ${
          isWide ? 'flex-row items-stretch' : 'flex-col'
        } ${
          isUnavailable
            ? 'opacity-75 cursor-not-allowed border-slate-200'
            : 'border-slate-200 hover:border-slate-400'
        }`}
      >
        <div
          className={`relative bg-slate-100 overflow-hidden shrink-0 ${
            isWide ? 'w-2/5 min-h-[7rem] h-auto' : `w-full ${size.box}`
          }`}
        >
          {showImage ? (
            <SmartImage
              src={cleanImage}
              alt={item.name || ''}
              loading="eager"
              onError={() => setExhausted(true)}
              onAllFailed={() => setExhausted(true)}
              className={`h-full w-full ${FIT[sizeKey]} object-center opacity-100 ${
                isUnavailable
                  ? 'grayscale-[40%] brightness-[0.85]'
                  : 'brightness-[1.02]'
              }`}
            />
          ) : (
            <div className="absolute inset-0 bg-slate-100 grid place-items-center text-slate-400">
              <LayoutGrid size={28} />
            </div>
          )}

          {isUnavailable && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center p-2">
              <span className="rounded-xl border border-slate-300 bg-white px-3 py-1 text-[11px] font-extrabold text-slate-800 shadow-xs">
                غير متاح حالياً
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/5 rounded-t-[inherit]" />

          {!isUnavailable && item.priceOnRequest && (
            <span className="absolute top-1.5 right-1.5 rounded-full bg-white/95 border border-slate-200 px-1.5 py-[2px] text-[9px] font-bold text-slate-800 shadow-xs">
              سعر عند التأكيد
            </span>
          )}
        </div>

        <div className={`p-2.5 bg-white flex-1 flex flex-col ${isWide ? 'justify-center' : ''}`}>
          <div className="flex flex-col items-start gap-1">
            <span
              className={`font-bold leading-snug ${
                isWide ? 'text-[14.5px]' : 'text-[13.5px]'
              } ${isUnavailable ? 'text-slate-500' : 'text-slate-900'}`}
            >
              {item.name}
            </span>
            {showBestSeller && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300 bg-amber-50 px-1.5 py-[1px] text-[9.5px] font-extrabold text-amber-800 leading-tight">
                <span>الأكثر مبيعاً</span>
                <span>🔥</span>
              </span>
            )}
          </div>
          {item.desc && (
            <div className={`text-[10.5px] text-slate-600 mt-0.5 ${isWide ? 'line-clamp-2' : 'line-clamp-1'}`}>
              {item.desc}
            </div>
          )}
          <div className={`flex items-end justify-between gap-1.5 ${isWide ? 'mt-2' : 'mt-auto pt-2'}`}>
            <span className="text-[11px] font-extrabold text-slate-900 leading-tight">
              {isUnavailable ? 'غير متاح حالياً' : itemPriceLabel(item)}
            </span>
            <span
              className={`shrink-0 h-7 w-7 grid place-items-center rounded-lg border ${
                isUnavailable
                  ? 'bg-slate-100 border-slate-200 text-slate-300'
                  : 'bg-slate-900 border-slate-900 text-white'
              }`}
            >
              <Plus size={14} strokeWidth={2.6} />
            </span>
          </div>
        </div>
      </button>

      {open && !isUnavailable && <ItemSheet item={item} image={cleanImage} onClose={() => setOpen(false)} />}
    </>
  )
}
