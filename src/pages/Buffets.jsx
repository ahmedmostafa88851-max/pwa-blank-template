import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Phone,
  MessageCircle,
  Sparkles,
  Layers,
  CalendarCheck,
  ArrowRight,
  MapPin,
} from 'lucide-react'
import { BRAND, customLogo } from '../constants'
import { useSettings } from '../hooks/useSite'
import VideoShowcase from '../components/VideoShowcase'

export default function Buffets() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [logoOk, setLogoOk] = useState(true)

  const logoSrc = useMemo(() => {
    const raw =
      (typeof customLogo === 'function' ? customLogo(settings) : customLogo) ||
      settings?.logo ||
      settings?.logoUrl ||
      ''
    return typeof raw === 'string' ? raw.trim() : ''
  }, [settings])

  useEffect(() => {
    setLogoOk(Boolean(logoSrc))
  }, [logoSrc])

  const primaryPhone = String(settings?.phones?.[0] || '').trim()
  const primaryWa = String(settings?.whatsapp?.[0] || primaryPhone || '')
    .replace(/[^\d]/g, '')

  const whatsappMessage = encodeURIComponent(
    'السلام عليكم، أرغب في الاستفسار وحجز باقة.'
  )

  const packages = [
    {
      title: 'الباقة الأولى',
      subtitle: 'خيار متكامل للتجمعات والفعاليات',
      desc: 'وصف عام للباقة الأولى يشمل التجهيز والتنظيم الأساسي بما يناسب احتياجات العميل.',
      icon: Layers,
    },
    {
      title: 'الباقة المتقدمة',
      subtitle: 'للمناسبات الخاصة والطلبات الكبيرة',
      desc: 'خيار أوسع مع مرونة في التخصيص والتنسيق المسبق حسب نوع المناسبة وعدد الضيوف.',
      icon: Sparkles,
    },
  ]

  const displayName = settings?.restaurantName || settings?.brandName || BRAND?.name || 'القالب'

  return (
    <div className="max-w-5xl mx-auto w-full px-3 md:px-8 pt-3 md:pt-6 pb-32 md:pb-14">
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 active:scale-95"
        >
          <ArrowRight size={15} />
          <span>رجوع</span>
        </button>

        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-800">
          <Sparkles size={13} />
          قسم الباقات والخدمات
        </span>
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 md:p-8 shadow-xs">
        <div className="flex flex-col items-center text-center">
          <div className="h-20 w-20 md:h-24 md:w-24 rounded-full overflow-hidden border border-slate-200 bg-slate-50 shadow-xs flex items-center justify-center">
            {logoOk && logoSrc ? (
              <img
                src={logoSrc}
                alt={displayName}
                onError={() => setLogoOk(false)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-2xl font-black text-slate-900">
                {displayName.slice(0, 1) || 'P'}
              </span>
            )}
          </div>

          <h1 className="font-display gold-text mt-3 text-2xl md:text-4xl">
            الباقات والخدمات الخاصة
          </h1>
          <p className="mt-1.5 max-w-xl text-[12.5px] md:text-sm text-slate-600 leading-relaxed">
            استعرض الباقات المتاحة وتواصل لإتمام الحجز أو طلب التفاصيل المناسبة لك.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 w-full max-w-lg">
            {primaryPhone && (
              <a
                href={`tel:${primaryPhone}`}
                aria-label="اتصال"
                title="اتصال"
                className="btn-gold inline-flex items-center justify-center gap-2 py-2.5 px-5 text-[13px] font-extrabold active:scale-95"
              >
                <Phone size={17} />
                <span>اتصال</span>
              </a>
            )}

            {primaryWa && (
              <a
                href={`https://wa.me/${primaryWa}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
                title="واتساب"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-50 py-2.5 px-5 text-[13px] font-extrabold text-emerald-700 hover:bg-emerald-100 active:scale-95"
              >
                <MessageCircle size={17} />
                <span>واتساب</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => navigate('/booking?type=buffet')}
              className="btn-ghost inline-flex items-center justify-center gap-2 py-2.5 px-4 text-[13px] font-bold active:scale-95"
            >
              <CalendarCheck size={16} />
              <span>نموذج الحجز</span>
            </button>
          </div>

          {(settings?.address || BRAND?.address) && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] text-slate-500">
              <MapPin size={13} className="text-slate-500 shrink-0" />
              <span>{settings?.address || BRAND.address}</span>
            </p>
          )}
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {packages.map((pkg) => {
          const Icon = pkg.icon
          return (
            <div
              key={pkg.title}
              className="rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-2xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800">
                  <Icon size={18} />
                </span>
                <div>
                  <h2 className="font-display text-lg gold-text leading-tight">
                    {pkg.title}
                  </h2>
                  <p className="text-[11px] text-slate-500">{pkg.subtitle}</p>
                </div>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-slate-600">
                {pkg.desc}
              </p>
            </div>
          )
        })}
      </section>

      <section id="buffet-videos" className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl md:text-2xl gold-text">
              معرض الفيديو
            </h2>
            <p className="text-[11.5px] text-slate-500">
              لقطات وعروض مرئية للباقات والخدمات المتاحة
            </p>
          </div>
        </div>
        <VideoShowcase />
      </section>
    </div>
  )
}
