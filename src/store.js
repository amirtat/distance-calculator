import { useState, useEffect } from 'react'

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored !== null ? JSON.parse(stored) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // ignore storage errors
    }
  }, [key, value])

  return [value, setValue]
}

const DEFAULT_SETTINGS = { greenMax: 40, redMin: 60, tripName: null }

export function useAppStore() {
  const [countries, setCountries] = useLocalStorage('dc_countries', [])
  const [routeCache, setRouteCache] = useLocalStorage('dc_route_cache', {})
  const [geoCache, setGeoCache] = useLocalStorage('dc_geo_cache', {})
  const [language, setLanguage] = useLocalStorage('dc_language', 'he')
  const [settings, setSettings] = useLocalStorage('dc_settings', DEFAULT_SETTINGS)

  const uid = () => Date.now().toString() + Math.random().toString(36).slice(2, 6)

  // ── Country CRUD ───────────────────────────────────────────
  const addCountry = (name, flag = '') =>
    setCountries((prev) => [...prev, { id: uid(), name, flag, zones: [] }])

  const updateCountry = (id, name, flag = '') =>
    setCountries((prev) => prev.map((c) => (c.id === id ? { ...c, name, flag } : c)))

  const deleteCountry = (id) =>
    setCountries((prev) => prev.filter((c) => c.id !== id))

  // ── Zone CRUD (within a country) ───────────────────────────
  const addZone = (countryId, name) =>
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? { ...c, zones: [...c.zones, { id: uid(), name, pois: [] }] }
          : c
      )
    )

  const updateZone = (countryId, zoneId, name) =>
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? { ...c, zones: c.zones.map((z) => (z.id === zoneId ? { ...z, name } : z)) }
          : c
      )
    )

  const deleteZone = (countryId, zoneId) =>
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? { ...c, zones: c.zones.filter((z) => z.id !== zoneId) }
          : c
      )
    )

  // ── POI CRUD (within a zone) ───────────────────────────────
  const addPOI = (countryId, zoneId, poi) =>
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? {
              ...c,
              zones: c.zones.map((z) =>
                z.id === zoneId
                  ? { ...z, pois: [...z.pois, { id: uid(), ...poi }] }
                  : z
              ),
            }
          : c
      )
    )

  const updatePOI = (countryId, zoneId, poiId, poi) =>
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? {
              ...c,
              zones: c.zones.map((z) =>
                z.id === zoneId
                  ? { ...z, pois: z.pois.map((p) => (p.id === poiId ? { ...p, ...poi } : p)) }
                  : z
              ),
            }
          : c
      )
    )

  const deletePOI = (countryId, zoneId, poiId) =>
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? {
              ...c,
              zones: c.zones.map((z) =>
                z.id === zoneId
                  ? { ...z, pois: z.pois.filter((p) => p.id !== poiId) }
                  : z
              ),
            }
          : c
      )
    )

  const reorderPOIs = (countryId, zoneId, fromIndex, toIndex) => {
    if (fromIndex === toIndex) return
    setCountries((prev) =>
      prev.map((c) =>
        c.id === countryId
          ? {
              ...c,
              zones: c.zones.map((z) => {
                if (z.id !== zoneId) return z
                const pois = [...z.pois]
                const [moved] = pois.splice(fromIndex, 1)
                pois.splice(toIndex, 0, moved)
                return { ...z, pois }
              }),
            }
          : c
      )
    )
  }

  // ── Route cache ────────────────────────────────────────────
  const getRouteCacheKey = (mode, oLat, oLon, dLat, dLon) => {
    const r = (n) => Math.round(n * 10000)
    return `${mode}:${r(oLat)},${r(oLon)}:${r(dLat)},${r(dLon)}`
  }
  const getRoute = (key) => routeCache[key] ?? null
  const setRoute = (key, value) => setRouteCache((prev) => ({ ...prev, [key]: value }))
  const clearRouteCache = () => setRouteCache({})

  // ── Geo cache ──────────────────────────────────────────────
  const getGeoCacheKey = (address) => address.trim().toLowerCase()
  const getGeo = (key) => geoCache[key] ?? null
  const setGeo = (key, value) => setGeoCache((prev) => ({ ...prev, [key]: value }))

  // ── Settings ───────────────────────────────────────────────
  const updateSettings = (patch) =>
    setSettings((prev) => ({ ...prev, ...patch }))

  // ── Export / Import ────────────────────────────────────────
  const exportData = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      countries,
      settings,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `distance-calculator-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importData = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          if (!Array.isArray(data.countries)) throw new Error('Invalid file')
          setCountries(data.countries)
          if (data.settings) setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
          resolve()
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = reject
      reader.readAsText(file)
    })

  return {
    countries,
    language,
    setLanguage,
    settings,
    updateSettings,
    addCountry,
    updateCountry,
    deleteCountry,
    addZone,
    updateZone,
    deleteZone,
    addPOI,
    updatePOI,
    deletePOI,
    reorderPOIs,
    getRouteCacheKey,
    getRoute,
    setRoute,
    clearRouteCache,
    getGeoCacheKey,
    getGeo,
    setGeo,
    exportData,
    importData,
  }
}
