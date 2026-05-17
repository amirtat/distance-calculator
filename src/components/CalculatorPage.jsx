import { useState, useRef } from 'react'
import {
  Car, PersonStanding, Bike, Search, RefreshCw,
  AlertCircle, Clock, Ruler, MapPin, CheckCircle2, Trash2,
  Plus, X, ChevronUp, ChevronDown, ChevronsUpDown,
} from 'lucide-react'
import { geocode, getRoute } from '../api'
import PhotonSearch from './PhotonSearch'

const MODES = [
  { key: 'car',     Icon: Car,            labelKey: 'modeCar' },
  { key: 'walking', Icon: PersonStanding, labelKey: 'modeWalking' },
  { key: 'bicycle', Icon: Bike,           labelKey: 'modeBicycle' },
]

function timeBadge(min, { greenMax, redMin }) {
  if (min == null) return null
  if (min <= greenMax) return { bg: 'bg-emerald-100', text: 'text-emerald-800', dot: 'bg-emerald-500' }
  if (min <= redMin)   return { bg: 'bg-amber-100',   text: 'text-amber-800',   dot: 'bg-amber-500' }
  return                      { bg: 'bg-red-100',      text: 'text-red-800',     dot: 'bg-red-500' }
}

function formatTime(min, t) {
  if (min == null) return '—'
  if (min < 60) return `${min} ${t.min}`
  const h = Math.floor(min / 60), m = min % 60
  return m > 0 ? `${h}${t.hour} ${m}${t.min}` : `${h}${t.hour}`
}

function SortHeader({ col, label, icon: Icon, sortCol, sortAsc, onSort }) {
  const active = sortCol === col
  return (
    <th
      onClick={() => onSort(col)}
      className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide cursor-pointer hover:text-slate-700 select-none group"
    >
      <div className="flex items-center gap-1">
        {Icon && <Icon size={12} />}
        {label}
        {active
          ? sortAsc
            ? <ChevronUp size={11} className="text-brand-500" />
            : <ChevronDown size={11} className="text-brand-500" />
          : <ChevronsUpDown size={11} className="text-slate-300 group-hover:text-slate-400" />
        }
      </div>
    </th>
  )
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5)

export default function CalculatorPage({ store, t, language }) {
  const {
    countries, settings,
    getRouteCacheKey, getRoute: getCached, setRoute,
    getGeoCacheKey, getGeo, setGeo,
    clearRouteCache,
  } = store

  // ── Tab management ──────────────────────────────────────────
  const firstCountryId = countries[0]?.id ?? ''

  const makeTab = (countryId = firstCountryId) => ({
    id: uid(),
    origin: '',
    originCoords: null,
    mode: 'car',
    filterCountry: countryId,
    filterZone: 'all',
    results: [],
    errors: [],
    hasCalculated: false,
    loading: false,
  })

  const [tabs, setTabs] = useState(() => [makeTab()])
  const [activeId, setActiveId] = useState(() => tabs[0].id)
  const [sortCol, setSortCol] = useState('duration')
  const [sortAsc, setSortAsc] = useState(true)

  const activeTab = tabs.find((t) => t.id === activeId) ?? tabs[0]

  const update = (id, patch) =>
    setTabs((prev) => prev.map((tab) => (tab.id === id ? { ...tab, ...patch } : tab)))

  function addTab() {
    const t = makeTab(activeTab.filterCountry)
    setTabs((prev) => [...prev, t])
    setActiveId(t.id)
  }

  function closeTab(id) {
    if (tabs.length === 1) return
    const idx = tabs.findIndex((t) => t.id === id)
    const next = tabs.filter((t) => t.id !== id)
    setTabs(next)
    if (activeId === id) setActiveId(next[Math.max(0, idx - 1)].id)
  }

  function tabLabel(tab, i) {
    if (tab.origin) return tab.origin.length > 24 ? tab.origin.slice(0, 24) + '…' : tab.origin
    return t.searchN(i + 1)
  }

  function handleSort(col) {
    if (sortCol === col) setSortAsc((a) => !a)
    else { setSortCol(col); setSortAsc(true) }
  }

  // ── Derived values for active tab ───────────────────────────
  const country = countries.find((c) => c.id === activeTab.filterCountry)
  const zonesForFilter = country?.zones ?? []

  const filteredPOIs = country
    ? country.zones
        .filter((z) => activeTab.filterZone === 'all' || z.id === activeTab.filterZone)
        .flatMap((z) =>
          z.pois.map((p) => ({
            ...p,
            zoneName: z.name,
            zoneId: z.id,
            countryName: country.name,
            countryFlag: country.flag ?? '',
          }))
        )
    : []

  // ── Geo resolution ──────────────────────────────────────────
  async function resolveGeo(address, storedCoords) {
    if (storedCoords) return storedCoords
    const key = getGeoCacheKey(address)
    const cached = getGeo(key)
    if (cached) return cached
    const coords = await geocode(address)
    setGeo(key, coords)
    return coords
  }

  // ── Calculate ───────────────────────────────────────────────
  async function calculate(forceRefresh = false) {
    const tab = tabs.find((t) => t.id === activeId)
    if (!tab) return

    if (!tab.origin.trim()) { update(activeId, { errors: [t.pleaseEnterOrigin] }); return }
    if (!tab.filterCountry)  { update(activeId, { errors: [t.selectCountryFirst] }); return }
    if (filteredPOIs.length === 0) { update(activeId, { errors: [t.noData] }); return }

    update(activeId, { loading: true, errors: [], results: [] })

    const errs = []
    let originCoords
    try {
      originCoords = await resolveGeo(tab.origin.trim(), tab.originCoords)
    } catch {
      update(activeId, { loading: false, errors: [t.geocodeError(tab.origin)] })
      return
    }

    const newResults = []
    for (const poi of filteredPOIs) {
      let destCoords
      try {
        destCoords = await resolveGeo(poi.address, poi.coordinates)
      } catch {
        errs.push(t.geocodeError(poi.address || poi.name))
        newResults.push({ poi, distance_km: null, duration_min: null, error: true })
        continue
      }

      const cacheKey = getRouteCacheKey(tab.mode, originCoords.lat, originCoords.lon, destCoords.lat, destCoords.lon)
      const cached = !forceRefresh && getCached(cacheKey)

      if (cached) {
        newResults.push({ poi, ...cached, fromCache: true })
      } else {
        try {
          const result = await getRoute(originCoords.lat, originCoords.lon, destCoords.lat, destCoords.lon, tab.mode)
          setRoute(cacheKey, result)
          newResults.push({ poi, ...result, fromCache: false })
        } catch {
          errs.push(t.routeError(poi.name))
          newResults.push({ poi, distance_km: null, duration_min: null, error: true })
        }
      }
      await new Promise((r) => setTimeout(r, 80))
    }

    update(activeId, { loading: false, results: newResults, errors: errs, hasCalculated: true })
  }

  // ── Sorted results ──────────────────────────────────────────
  const sortedResults = [...activeTab.results].sort((a, b) => {
    let va, vb
    if (sortCol === 'name')     { va = a.poi.name;        vb = b.poi.name }
    else if (sortCol === 'zone') { va = a.poi.zoneName;   vb = b.poi.zoneName }
    else if (sortCol === 'dist') { va = a.distance_km ?? Infinity; vb = b.distance_km ?? Infinity }
    else                         { va = a.duration_min ?? Infinity; vb = b.duration_min ?? Infinity }
    if (typeof va === 'string') return sortAsc ? va.localeCompare(vb, 'he') : vb.localeCompare(va, 'he')
    return sortAsc ? va - vb : vb - va
  })

  const showZoneCol = activeTab.filterZone === 'all' && zonesForFilter.length > 1

  const legendItems = [
    { dot: 'bg-emerald-500', label: `≤ ${settings.greenMax} ${t.min}` },
    { dot: 'bg-amber-500',   label: `${settings.greenMax}–${settings.redMin} ${t.min}` },
    { dot: 'bg-red-500',     label: `> ${settings.redMin} ${t.min}` },
  ]

  // ── Render ──────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1 overflow-hidden">

      {/* Tab bar */}
      <div className="flex items-center bg-white border-b border-slate-200 overflow-x-auto flex-shrink-0">
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            onClick={() => setActiveId(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap flex-shrink-0 ${
              activeId === tab.id
                ? 'border-brand-500 text-brand-700 bg-brand-50/50'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{tabLabel(tab, i)}</span>
            {tab.hasCalculated && !tab.loading && (
              <span className="bg-brand-100 text-brand-700 text-xs rounded-full px-1.5 font-semibold leading-5">
                {tab.results.filter((r) => !r.error).length}
              </span>
            )}
            {tab.loading && <RefreshCw size={12} className="animate-spin text-brand-400" />}
            {tabs.length > 1 && (
              <span
                role="button"
                onClick={(e) => { e.stopPropagation(); closeTab(tab.id) }}
                className="ms-0.5 text-slate-300 hover:text-slate-600 transition-colors"
              >
                <X size={12} />
              </span>
            )}
          </button>
        ))}
        <button
          onClick={addTab}
          title={t.newTab}
          className="px-3 py-3 text-slate-400 hover:text-brand-600 hover:bg-slate-50 transition-colors flex-shrink-0 border-b-2 border-transparent"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

          {/* No countries warning */}
          {countries.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-sm text-amber-700">
              <AlertCircle size={16} className="flex-shrink-0" />
              {t.noCountriesForSearch}
            </div>
          )}

          {/* Input card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">

              {/* Origin */}
              <div className="xl:col-span-4">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  {t.startingPoint}
                </label>
                <PhotonSearch
                  value={activeTab.origin}
                  placeholder={t.startingPointPlaceholder}
                  onChange={(addr, coords) => update(activeId, { origin: addr, originCoords: coords })}
                  onSelect={({ address, coordinates }) => update(activeId, { origin: address, originCoords: coordinates })}
                />
              </div>

              {/* Travel mode */}
              <div className="xl:col-span-3">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  {t.travelMode}
                </label>
                <div className="flex rounded-xl border border-slate-300 overflow-hidden h-[42px]">
                  {MODES.map(({ key, Icon, labelKey }) => (
                    <button
                      key={key}
                      onClick={() => update(activeId, { mode: key })}
                      className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors ${
                        activeTab.mode === key ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                      title={t[labelKey]}
                    >
                      <Icon size={14} />
                      <span className="hidden sm:inline">{t[labelKey]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Country filter (required) */}
              <div className="xl:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  {t.filterByCountry} *
                </label>
                <select
                  className={`w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white h-[42px] ${
                    !activeTab.filterCountry ? 'text-slate-400 border-amber-300' : 'text-slate-700 border-slate-300'
                  }`}
                  value={activeTab.filterCountry}
                  onChange={(e) => update(activeId, { filterCountry: e.target.value, filterZone: 'all' })}
                >
                  {!activeTab.filterCountry && (
                    <option value="" disabled>{language === 'he' ? 'בחר מדינה' : 'Select country'}</option>
                  )}
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.flag ? `${c.flag} ${c.name}` : c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Zone filter */}
              <div className="xl:col-span-3">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                  {t.filterByZone}
                </label>
                <select
                  className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white h-[42px] disabled:opacity-50"
                  value={activeTab.filterZone}
                  onChange={(e) => update(activeId, { filterZone: e.target.value })}
                  disabled={!activeTab.filterCountry}
                >
                  <option value="all">{t.allZones}</option>
                  {zonesForFilter.map((z) => (
                    <option key={z.id} value={z.id}>{z.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center gap-3 flex-wrap">
              <button
                onClick={() => calculate(false)}
                disabled={activeTab.loading || !activeTab.filterCountry}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {activeTab.loading
                  ? <RefreshCw size={15} className="animate-spin" />
                  : <Search size={15} />
                }
                {activeTab.loading ? t.calculating : t.calculate}
              </button>

              {activeTab.hasCalculated && !activeTab.loading && (
                <button
                  onClick={() => calculate(true)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <RefreshCw size={14} />{t.refreshAll}
                </button>
              )}

              {activeTab.hasCalculated && !activeTab.loading && (
                <button
                  onClick={() => { clearRouteCache(); update(activeId, { results: [], hasCalculated: false }) }}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-500 bg-white border border-red-200 rounded-xl hover:bg-red-50 transition-colors ms-auto"
                >
                  <Trash2 size={14} />{t.clearRouteCache}
                </button>
              )}
            </div>
          </div>

          {/* Errors */}
          {activeTab.errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-1">
              {activeTab.errors.map((err, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-red-700">
                  <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />{err}
                </div>
              ))}
            </div>
          )}

          {/* Results table */}
          {sortedResults.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {showZoneCol && (
                        <SortHeader col="zone" label={t.colZone} icon={MapPin} sortCol={sortCol} sortAsc={sortAsc} onSort={handleSort} />
                      )}
                      <SortHeader col="name" label={t.colName} sortCol={sortCol} sortAsc={sortAsc} onSort={handleSort} />
                      <th className="px-4 py-3 text-start text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">
                        {t.colDescription}
                      </th>
                      <SortHeader col="duration" label={t.colTime} icon={Clock} sortCol={sortCol} sortAsc={sortAsc} onSort={handleSort} />
                      <SortHeader col="dist" label={t.colDistance} icon={Ruler} sortCol={sortCol} sortAsc={sortAsc} onSort={handleSort} />
                      <th className="px-3 py-3 w-6" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedResults.map(({ poi, distance_km, duration_min, error, fromCache }) => {
                      const badge = timeBadge(duration_min, settings)
                      return (
                        <tr key={poi.id} className="hover:bg-slate-50 transition-colors">
                          {showZoneCol && (
                            <td className="px-4 py-3.5">
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
                                <MapPin size={10} />{poi.zoneName}
                              </span>
                            </td>
                          )}
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-800">{poi.name}</div>
                            {poi.description && (
                              <div className="text-xs text-slate-400 mt-0.5 md:hidden line-clamp-1">{poi.description}</div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 hidden md:table-cell">
                            <span className="text-slate-500 text-xs line-clamp-2">{poi.description}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            {error ? <span className="text-red-400 text-xs">—</span> : badge && (
                              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold rounded-full px-2.5 py-1 ${badge.bg} ${badge.text}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                                {formatTime(duration_min, t)}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            {error
                              ? <span className="text-red-400 text-xs">—</span>
                              : <span className="text-slate-700 font-medium">{distance_km} {t.km}</span>
                            }
                          </td>
                          <td className="px-3 py-3.5">
                            {fromCache && !error && (
                              <CheckCircle2 size={13} className="text-slate-300" title={t.cached} />
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Legend */}
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center gap-5 flex-wrap">
                {legendItems.map(({ dot, label }) => (
                  <div key={label} className="flex items-center gap-1.5 text-xs text-slate-500">
                    <span className={`w-2 h-2 rounded-full ${dot}`} />{label}
                  </div>
                ))}
                <div className="flex items-center gap-1.5 text-xs text-slate-400 ms-auto">
                  <CheckCircle2 size={12} />
                  {language === 'he' ? 'תוצאה מהקאש' : 'From cache'}
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {!activeTab.loading && !activeTab.hasCalculated && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-200 flex items-center justify-center mb-4">
                <Search size={24} className="text-slate-300" />
              </div>
              <p className="text-slate-500 text-sm">
                {!activeTab.filterCountry
                  ? t.selectCountryFirst
                  : language === 'he' ? 'הכנס נקודת מוצא ולחץ על חשב מרחקים' : 'Enter a starting point and click Calculate'
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
