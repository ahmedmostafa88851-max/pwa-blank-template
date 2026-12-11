// BottomNav.jsx
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LayoutGrid, Flame, ShoppingBag, User, Sparkles } from 'lucide-react'
import { useCart } from '../hooks/useCart'

export default function BottomNav() {
  const { count } = useCart()
  const location = useLocation()
  const navigate = useNavigate()

  const itemsCount = Number(count) || 0

  const isBuffetActive =
    location.pathname.startsWith('/buffets') ||
    (location.pathname.startsWith('/booking') &&
      location.search.includes('buffet'))

  const linkClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 text-[10.5px] font-bold transition-colors ${
      isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
    }`

  return (
    <nav
      aria-label="التنقل السفلي"
      className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom,0px)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end px-1 pt-1">
        <NavLink to="/" end className={linkClass}>
          <LayoutGrid size={18} />
          <span>الرئيسية</span>
        </NavLink>

        <NavLink to="/offers" className={linkClass}>
          <Flame size={18} />
          <span>العروض</span>
        </NavLink>

        <div className="relative flex flex-col items-center justify-center -mt-4 pb-1">
          <button
            type="button"
            onClick={() => navigate('/buffets')}
            aria-current={isBuffetActive ? 'page' : undefined}
            className={`group relative flex h-13 w-13 items-center justify-center rounded-full border-2 transition-transform active:scale-95 ${
              isBuffetActive
                ? 'border-slate-900 bg-slate-900 text-white shadow-[0_8px_22px_rgba(15,23,42,0.35)]'
                : 'border-slate-200 bg-slate-900 text-white shadow-[0_8px_20px_rgba(15,23,42,0.22)]'
            }`}
          >
            <Sparkles size={20} strokeWidth={2.5} />
          </button>
          <span
            className={`mt-0.5 text-[10.5px] font-extrabold leading-none ${
              isBuffetActive ? 'text-slate-900' : 'text-slate-600'
            }`}
          >
            الباقات
          </span>
        </div>

        <NavLink to="/cart" className={linkClass}>
          <span className="relative inline-flex">
            <ShoppingBag size={18} />
            {itemsCount > 0 && (
              <span className="-top-1.5 -left-2 absolute min-w-[16px] h-4 px-1 rounded-full bg-slate-900 text-white text-[10px] font-black grid place-items-center">
                {itemsCount}
              </span>
            )}
          </span>
          <span>السلة</span>
        </NavLink>

        <NavLink to="/orders" className={linkClass}>
          <User size={18} />
          <span>حسابي</span>
        </NavLink>
      </div>
    </nav>
  )
}
