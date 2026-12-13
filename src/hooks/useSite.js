import { useEffect, useMemo, useRef, useState } from 'react'
import { useLiveShared } from '../lib/useLive'
import { BRAND, CATEGORIES, PHONE_NUMBERS, WHATSAPP_NUMBERS } from '../constants'

export const DEFAULT_SETTINGS = {
  id: 'site',
  restaurantName: BRAND.name,
  brandName: BRAND.name,
  tagline: BRAND.tagline,
  isOpen: true,
  deliveryFee: 0,
  minOrder: 0,
  deliveryTime: '',
  pickupTime: '',
  deliveryNote: 'تُحسب رسوم التوصيل تلقائيًا عند اختيار التوصيل.',
  whatsapp: WHATSAPP_NUMBERS,
  phones: PHONE_NUMBERS,
  address: BRAND.address || '',
  closedMessage: 'المتجر مغلق حاليًا، يمكنك تصفح المحتوى.',
  logo: BRAND.logo || '/khayala-logo.png',
  coverImage: '',
  coverOpacity: 32,
  coverPosition: 'center',
  coverGradient: true,
  categoryImages: {},
}

export const DEFAULT_COUPONS = []

const KEYS = {
  localMenu: 'khayala_local_menu_v1',
  deletedMenu: 'khayala_deleted_menu_v1',
  localBanners: 'khayala_local_banners_v1',
  deletedBanners: 'khayala_deleted_banners_v1',
  localCoupons: 'khayala_local_coupons_v1',
  deletedCoupons: 'khayala_deleted_coupons_v1',
  localVideos: 'khayala_local_videos_v1',
  deletedVideos: 'khayala_deleted_videos_v1',
}

const LEGACY_KEYS = [
  'template_local_menu_v1',
  'template_deleted_menu_v1',
  'template_local_banners_v1',
  'template_deleted_banners_v1',
  'template_local_coupons_v1',
  'template_deleted_coupons_v1',
  'template_local_videos_v1',
  'template_deleted_videos_v1',
  'fakhama_local_videos_v1',
]

function isStaleLegacyValue(val) {
  const clean = String(val || '').trim().toLowerCase()
  if (!clean) return false
  return (
    clean.includes('فخامة') ||
    clean.includes('فخامه') ||
    clean.includes('fakhama') ||
    clean.includes('alfakhamah') ||
    clean.includes('bay-alfakhamah')
  )
}

function sanitizeImageUrl(url) {
  const clean = typeof url === 'string' ? url.trim() : ''
  if (!clean || isStaleLegacyValue(clean)) return ''
  return clean
}

function purgeLegacyStorageKeys() {
  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key)
    }
  } catch {
    // تجاهل
  }
}

purgeLegacyStorageKeys()

function parseStorageArray(raw) {
  try {
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

function useSyncedStorage(localKey, deletedKey) {
  const rawRef = useRef({
    local: null,
    deleted: null,
  })

  const [state, setState] = useState(() => {
    purgeLegacyStorageKeys()
    let localRaw = '[]'
    let deletedRaw = '[]'
    try {
      localRaw = localStorage.getItem(localKey) ?? '[]'
      deletedRaw = deletedKey ? (localStorage.getItem(deletedKey) ?? '[]') : '[]'
    } catch {
      // تجاهل
    }
    rawRef.current = { local: localRaw, deleted: deletedRaw }
    return {
      localItems: parseStorageArray(localRaw),
      deletedIds: deletedKey ? parseStorageArray(deletedRaw).map(String) : [],
    }
  })

  useEffect(() => {
    const syncIfChanged = () => {
      try {
        const nextLocalRaw = localStorage.getItem(localKey) ?? '[]'
        const nextDeletedRaw = deletedKey ? (localStorage.getItem(deletedKey) ?? '[]') : '[]'
        if (
          nextLocalRaw === rawRef.current.local &&
          nextDeletedRaw === rawRef.current.deleted
        ) {
          return
        }
        rawRef.current = { local: nextLocalRaw, deleted: nextDeletedRaw }
        setState({
          localItems: parseStorageArray(nextLocalRaw),
          deletedIds: deletedKey ? parseStorageArray(nextDeletedRaw).map(String) : [],
        })
      } catch {
        // تجاهل
      }
    }

    const onStorage = (e) => {
      if (!e || !e.key || e.key === localKey || (deletedKey && e.key === deletedKey)) {
        syncIfChanged()
      }
    }

    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
    }
  }, [localKey, deletedKey])

  return state
}

function mergeById(remoteList, localList, deletedIds) {
  const deletedSet = new Set((deletedIds || []).map(String))
  const map = new Map()

  for (const row of Array.isArray(remoteList) ? remoteList : []) {
    if (!row || row.id == null) continue
    const idStr = String(row.id)
    if (!deletedSet.has(idStr)) {
      map.set(idStr, { ...row, image: sanitizeImageUrl(row.image) })
    }
  }

  for (const loc of Array.isArray(localList) ? localList : []) {
    if (!loc || loc.id == null) continue
    const idStr = String(loc.id)
    if (!deletedSet.has(idStr)) {
      const prev = map.get(idStr)
      const resolvedImg =
        sanitizeImageUrl(loc.image) || sanitizeImageUrl(prev?.image) || ''
      map.set(idStr, prev ? { ...prev, ...loc, image: resolvedImg } : { ...loc, image: resolvedImg })
    }
  }

  return Array.from(map.values())
}

function normalizeRow(row) {
  if (!row || typeof row !== 'object') return null
  const inner = row.data && typeof row.data === 'object' ? row.data : {}
  const rawCategory = inner.category ?? row.category ?? ''
  const merged = {
    ...inner,
    ...row,
    id: inner.id ?? row.id,
    category: String(rawCategory).trim().toLowerCase(),
    image: sanitizeImageUrl(inner.image ?? row.image ?? ''),
  }
  return merged.id != null ? merged : null
}

function normalizeList(rows) {
  if (!Array.isArray(rows)) return []
  const result = []
  for (let i = 0; i < rows.length; i += 1) {
    const item = normalizeRow(rows[i])
    if (item) result.push(item)
  }
  return result
}

function useFallbackJson(url, shouldLoad = true) {
  const [items, setItems] = useState([])
  const [loadingFallback, setLoadingFallback] = useState(!!shouldLoad)

  useEffect(() => {
    if (!shouldLoad) {
      setLoadingFallback(false)
      return
    }
    let active = true
    setLoadingFallback(true)
    fetch(url)
      .then((res) => (res.ok ? res.json() : []))
      .then((json) => {
        if (!active) return
        setItems(normalizeList(json))
      })
      .catch(() => {
        if (active) setItems([])
      })
      .finally(() => {
        if (active) setLoadingFallback(false)
      })

    return () => {
      active = false
    }
  }, [url, shouldLoad])

  return { fallbackItems: items, loadingFallback }
}

export function useSettings() {
  const { data, loading, refetch } = useLiveShared('settings')
  const liveNormalized = useMemo(() => normalizeList(data), [data])
  const liveFound = useMemo(
    () => liveNormalized.find((r) => r && r.id === 'site') || liveNormalized[0] || null,
    [liveNormalized],
  )

  const needFallback = !loading && !liveFound
  const { fallbackItems, loadingFallback } = useFallbackJson('/data/settings.json', needFallback)
  const fallbackFound = useMemo(
    () => fallbackItems.find((r) => r && r.id === 'site') || fallbackItems[0] || null,
    [fallbackItems],
  )

  const found = liveFound || fallbackFound

  const settings = useMemo(() => {
    const base = {
      ...DEFAULT_SETTINGS,
      restaurantName: BRAND.name,
      brandName: BRAND.name,
      tagline: BRAND.tagline,
      logo: BRAND.logo || '/khayala-logo.png',
      address: BRAND.address || DEFAULT_SETTINGS.address,
      whatsapp: WHATSAPP_NUMBERS.length ? WHATSAPP_NUMBERS : DEFAULT_SETTINGS.whatsapp,
      phones: PHONE_NUMBERS.length ? PHONE_NUMBERS : DEFAULT_SETTINGS.phones,
    }

    if (!found) return base

    const cleanCover = sanitizeImageUrl(found.coverImage)
    const cleanCats = {}
    if (found.categoryImages && typeof found.categoryImages === 'object') {
      for (const [k, v] of Object.entries(found.categoryImages)) {
        const cleanUrl = sanitizeImageUrl(v)
        if (cleanUrl) cleanCats[k] = cleanUrl
      }
    }

    return {
      ...base,
      ...found,
      restaurantName: BRAND.name,
      brandName: BRAND.name,
      tagline: BRAND.tagline,
      logo: BRAND.logo || '/khayala-logo.png',
      coverImage: cleanCover,
      address: BRAND.address || base.address,
      whatsapp: WHATSAPP_NUMBERS.length
        ? WHATSAPP_NUMBERS
        : (Array.isArray(found.whatsapp) && found.whatsapp.length ? found.whatsapp : base.whatsapp),
      phones: PHONE_NUMBERS.length
        ? PHONE_NUMBERS
        : (Array.isArray(found.phones) && found.phones.length ? found.phones : base.phones),
      categoryImages: {
        ...base.categoryImages,
        ...cleanCats,
      },
    }
  }, [found])

  return {
    settings,
    loading: loading || (needFallback && loadingFallback),
    refetch,
  }
}

const CATEGORY_ORDER = CATEGORIES.map((c) => c.key)

function categoryRank(category) {
  const idx = CATEGORY_ORDER.indexOf(category)
  return idx === -1 ? CATEGORY_ORDER.length + 1 : idx
}

export function sortMenu(rows) {
  const list = Array.isArray(rows) ? rows : []
  return [...list].sort((a, b) => {
    const ca = categoryRank(a?.category)
    const cb = categoryRank(b?.category)
    if (ca !== cb) return ca - cb
    return (Number(a?.sort) || 0) - (Number(b?.sort) || 0)
  })
}

export function useMenu() {
  const { data, loading, refetch } = useLiveShared('menu')
  const liveRows = useMemo(() => normalizeList(data), [data])
  const { fallbackItems, loadingFallback } = useFallbackJson('/data/menu.json', !loading && !liveRows.length)
  const { localItems, deletedIds } = useSyncedStorage(KEYS.localMenu, KEYS.deletedMenu)
  const normalizedLocal = useMemo(() => normalizeList(localItems), [localItems])

  const combinedRemote = liveRows.length ? liveRows : fallbackItems
  const merged = useMemo(
    () => mergeById(combinedRemote, normalizedLocal, deletedIds),
    [combinedRemote, normalizedLocal, deletedIds],
  )
  const sortedMenu = useMemo(() => sortMenu(merged), [merged])

  return {
    menu: sortedMenu,
    loading: loading && loadingFallback,
    refetch,
    count: merged.length,
  }
}

export function useBanners() {
  const { data, loading, refetch } = useLiveShared('banners')
  const liveRows = useMemo(() => normalizeList(data), [data])
  const { fallbackItems, loadingFallback } = useFallbackJson('/data/banners.json', !loading && !liveRows.length)
  const { localItems, deletedIds } = useSyncedStorage(KEYS.localBanners, KEYS.deletedBanners)
  const normalizedLocal = useMemo(() => normalizeList(localItems), [localItems])

  const combinedRemote = liveRows.length ? liveRows : fallbackItems
  const merged = useMemo(
    () => mergeById(combinedRemote, normalizedLocal, deletedIds),
    [combinedRemote, normalizedLocal, deletedIds],
  )

  const rows = useMemo(
    () =>
      merged
        .filter((b) => b && b.active !== false)
        .sort((a, b) => (Number(a?.sort) || 0) - (Number(b?.sort) || 0)),
    [merged],
  )

  return {
    banners: rows,
    allBanners: merged,
    loading: loading && loadingFallback,
    refetch,
  }
}

export function useVideos() {
  const { data, loading, refetch } = useLiveShared('videos')
  const liveRows = useMemo(() => normalizeList(data), [data])
  const { localItems, deletedIds } = useSyncedStorage(KEYS.localVideos, KEYS.deletedVideos)
  const normalizedLocal = useMemo(() => normalizeList(localItems), [localItems])

  const merged = useMemo(
    () => mergeById(liveRows, normalizedLocal, deletedIds),
    [liveRows, normalizedLocal, deletedIds],
  )

  const rows = useMemo(
    () =>
      merged
        .filter((v) => v && v.active !== false && String(v.videoUrl || '').trim() && !isStaleLegacyValue(v.videoUrl))
        .sort((a, b) => (Number(a?.sort) || 0) - (Number(b?.sort) || 0)),
    [merged],
  )

  return { videos: rows, allVideos: merged, loading, refetch }
}

export function useCoupons() {
  const { data, loading, refetch } = useLiveShared('coupons')
  const liveRows = useMemo(() => normalizeList(data), [data])
  const { localItems, deletedIds } = useSyncedStorage(KEYS.localCoupons, KEYS.deletedCoupons)
  const normalizedLocal = useMemo(() => normalizeList(localItems), [localItems])

  const merged = useMemo(() => {
    const combined = [...DEFAULT_COUPONS, ...liveRows]
    return mergeById(combined, normalizedLocal, deletedIds)
  }, [liveRows, normalizedLocal, deletedIds])

  const coupons = useMemo(() => {
    const byCode = new Map()
    for (const item of merged) {
      const key = String(item?.code || '').trim().toUpperCase()
      if (key && !isStaleLegacyValue(key)) byCode.set(key, item)
    }
    return Array.from(byCode.values())
  }, [merged])

  return { coupons, loading, refetch }
}

export function findCoupon(coupons, code) {
  const wanted = String(code || '').trim().toUpperCase()
  if (!wanted) return null
  return (
    (Array.isArray(coupons) ? coupons : []).find(
      (c) => c && c.active !== false && String(c.code || '').trim().toUpperCase() === wanted,
    ) || null
  )
}
