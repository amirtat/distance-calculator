import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { MapPin, Loader2, Search, Link, X, ExternalLink } from 'lucide-react'

// ── Google Maps coordinate extraction ─────────────────────────
function extractGoogleMapsCoords(text) {
  if (!text) return null
  const patterns = [
    /@(-?\d+\.\d{4,}),(-?\d+\.\d{4,}),/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /center=(-?\d+\.\d{4,})%2C(-?\d+\.\d{4,})/,
    /"lat":(-?\d+\.\d{4,}),"lng":(-?\d+\.\d{4,})/,
  ]
  for (const re of patterns) {
    const m = text.match(re)
    if (m) return { lat: parseFloat(m[1]), lon: parseFloat(m[2]) }
  }
  return null
}

function isGoogleMapsUrl(text) {
  return (
    text.includes('google.com/maps') ||
    text.includes('maps.app.goo.gl') ||
    text.includes('goo.gl/maps')
  )
}

async function resolveGoogleMapsUrl(url) {
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`
  const resp = await fetch(proxyUrl, { signal: AbortSignal.timeout(10000) })
  if (!resp.ok) throw new Error('proxy error')
  const data = await resp.json()
  const coords = extractGoogleMapsCoords(data.contents || '')
  if (coords) return coords
  throw new Error('coords not found')
}

function formatFeature(props) {
  const parts = [
    props.name,
    props.street
      ? props.housenumber
        ? `${props.street} ${props.housenumber}`
        : props.street
      : null,
    props.city || props.town || props.village || props.municipality,
    props.state,
    props.country,
  ].filter(Boolean)
  return parts.filter((p, i) => p !== parts[i - 1]).join(', ')
}

// ── Component ──────────────────────────────────────────────────
export default function PhotonSearch({ value, onChange, onSelect, placeholder, className = '' }) {
  const [query, setQuery] = useState(value || '')
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(-1)
  const [noResults, setNoResults] = useState(false)
  const [fromGoogleMaps, setFromGoogleMaps] = useState(false)
  const [resolveError, setResolveError] = useState(false)
  // Portal dropdown position (fixed coordinates)
  const [dropStyle, setDropStyle] = useState(null)

  const debounceRef = useRef(null)
  const inputRef = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    setQuery(value || '')
    if (!value) resetState()
  }, [value])

  // Close on outside click (must check both input wrapper and portal dropdown)
  useEffect(() => {
    function handler(e) {
      const clickedInput = inputRef.current?.closest('[data-photon]')?.contains(e.target)
      const clickedDropdown = dropdownRef.current?.contains(e.target)
      if (!clickedInput && !clickedDropdown) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function resetState() {
    setFromGoogleMaps(false)
    setNoResults(false)
    setResolveError(false)
  }

  function calcDropStyle() {
    if (!inputRef.current) return
    const rect = inputRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const spaceAbove = rect.top
    const goUp = spaceBelow < 240 && spaceAbove > spaceBelow

    setDropStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      zIndex: 99999,
      ...(goUp
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 }),
    })
  }

  function doSearch(q) {
    if (q.length < 2) { setSuggestions([]); setOpen(false); setNoResults(false); return }
    setLoading(true)
    setNoResults(false)
    fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en`)
      .then((r) => r.json())
      .then((data) => {
        const features = data.features || []
        setSuggestions(features)
        if (features.length > 0) {
          calcDropStyle()
          setOpen(true)
        } else {
          setOpen(false)
          setNoResults(q.length >= 3)
        }
        setHighlighted(-1)
      })
      .catch(() => { setSuggestions([]); setNoResults(true) })
      .finally(() => setLoading(false))
  }

  function handleChange(e) {
    const q = e.target.value
    setQuery(q)
    resetState()
    onChange?.(q, null)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(q), 320)
  }

  function handlePaste(e) {
    const pasted = (e.clipboardData?.getData('text') ?? '').trim()
    if (!isGoogleMapsUrl(pasted)) return

    e.preventDefault()
    resetState()
    setSuggestions([])
    setOpen(false)

    const direct = extractGoogleMapsCoords(pasted)
    if (direct) { applyGoogleMapsCoords(pasted, direct); return }

    setQuery(pasted)
    setLoading(true)
    resolveGoogleMapsUrl(pasted)
      .then((coords) => applyGoogleMapsCoords(pasted, coords))
      .catch(() => { setLoading(false); setQuery(pasted); setResolveError(true) })
  }

  function applyGoogleMapsCoords(originalUrl, coords) {
    const nameMatch = originalUrl.match(/maps\/place\/([^/@?&]+)/)
    const rawName = nameMatch
      ? decodeURIComponent(nameMatch[1].replace(/\+/g, ' ')).replace(/_/g, ' ')
      : `${coords.lat.toFixed(5)}, ${coords.lon.toFixed(5)}`
    setQuery(rawName)
    setFromGoogleMaps(true)
    setLoading(false)
    onChange?.(rawName, coords)
    onSelect?.({ address: rawName, coordinates: coords })
  }

  function handleSelect(feature) {
    const props = feature.properties
    const [lon, lat] = feature.geometry.coordinates
    const label = formatFeature(props)
    setQuery(label)
    setSuggestions([])
    setOpen(false)
    resetState()
    onChange?.(label, { lat, lon })
    onSelect?.({ address: label, coordinates: { lat, lon } })
  }

  function handleClear() {
    setQuery('')
    resetState()
    setSuggestions([])
    setOpen(false)
    onChange?.('', null)
  }

  function handleKeyDown(e) {
    if (!open) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted((h) => Math.min(h + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlighted((h) => Math.max(h - 1, 0)) }
    else if (e.key === 'Enter' && highlighted >= 0) { e.preventDefault(); handleSelect(suggestions[highlighted]) }
    else if (e.key === 'Escape') setOpen(false)
  }

  const showDropdown = open && suggestions.length > 0

  return (
    <div data-photon className={`relative ${className}`}>
      {/* Input */}
      <div className="relative">
        {fromGoogleMaps
          ? <Link size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
          : <MapPin size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        }
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          onFocus={() => { if (suggestions.length > 0) { calcDropStyle(); setOpen(true) } }}
          placeholder={placeholder}
          className={`w-full border rounded-xl ps-9 pe-9 py-2.5 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm bg-white transition-colors ${
            fromGoogleMaps
              ? 'border-emerald-300 text-emerald-800 bg-emerald-50'
              : resolveError
              ? 'border-red-300 bg-red-50'
              : 'border-slate-300 text-slate-800'
          }`}
          autoComplete="off"
        />
        <div className="absolute end-3 top-1/2 -translate-y-1/2">
          {loading
            ? <Loader2 size={14} className="text-slate-400 animate-spin" />
            : query
            ? <button onClick={handleClear} className="text-slate-300 hover:text-slate-500 transition-colors"><X size={14} /></button>
            : <Search size={14} className="text-slate-300" />
          }
        </div>
      </div>

      {/* Status hints */}
      {loading && isGoogleMapsUrl(query) && (
        <p className="mt-1 text-xs text-brand-600 flex items-center gap-1.5">
          <Loader2 size={10} className="animate-spin" /> מעבד קישור גוגל מפות...
        </p>
      )}
      {fromGoogleMaps && !loading && (
        <p className="mt-1 text-xs text-emerald-600 flex items-center gap-1">
          <Link size={10} /> מיקום אומת מגוגל מפות ✓
        </p>
      )}
      {resolveError && (
        <p className="mt-1 text-xs text-red-500">
          לא הצלחנו לקרוא את הקישור. נסה להעתיק את ה-URL המלא מסרגל הכתובות.
        </p>
      )}
      {noResults && !fromGoogleMaps && !resolveError && (
        <p className="mt-1 text-xs text-amber-600">
          לא נמצא — הדבק קישור מגוגל מפות כדי להשתמש במיקום מדויק
        </p>
      )}

      {/* Dropdown via Portal — renders at document.body, never clipped by parent overflow */}
      {showDropdown && dropStyle && createPortal(
        <div ref={dropdownRef} style={dropStyle} className="bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden">
          <ul className="max-h-56 overflow-y-auto">
            {suggestions.map((feature, i) => {
              const props = feature.properties
              const label = formatFeature(props)
              const subLabel = [props.city || props.town || props.village, props.country]
                .filter(Boolean)
                .filter((p, idx, arr) => p !== arr[idx - 1])
                .join(', ')
              return (
                <li key={i}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(feature)}
                    className={`w-full text-start px-4 py-2.5 flex items-start gap-3 transition-colors ${
                      i === highlighted ? 'bg-brand-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <MapPin size={14} className="mt-0.5 flex-shrink-0 text-brand-400" />
                    <div className="min-w-0">
                      <div className="text-sm text-slate-800 font-medium truncate">
                        {props.name || label}
                      </div>
                      {subLabel && props.name && (
                        <div className="text-xs text-slate-400 truncate">{subLabel}</div>
                      )}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
          {/* Always-visible footer */}
          <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 flex items-center gap-2">
            <ExternalLink size={12} className="text-slate-400 flex-shrink-0" />
            <span className="text-xs text-slate-500">
              לא מצאת?{' '}
              <span className="font-medium text-brand-600">
                חפש בגוגל מפות ← העתק קישור ← הדבק כאן
              </span>
            </span>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
