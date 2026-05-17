import { useState, useRef } from 'react'
import { Pencil, Trash2, MapPin, Plus, ChevronRight, Globe, Layers, CheckCircle2, GripVertical } from 'lucide-react'
import Modal from './Modal'
import PhotonSearch from './PhotonSearch'
import { detectFlag } from '../countryFlags'

// ── Reusable form components ──────────────────────────────────

function CountryForm({ initial, onSave, onCancel, t }) {
  const [name, setName] = useState(initial?.name ?? '')
  const flag = detectFlag(name) || initial?.flag || ''

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{t.countryName}</label>
        <div className="flex gap-2 items-center">
          <div className="w-11 h-10 flex items-center justify-center text-2xl bg-slate-50 border border-slate-200 rounded-lg flex-shrink-0 transition-all">
            {flag || '🏳'}
          </div>
          <input
            autoFocus
            className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && name.trim() && onSave(name.trim(), flag)}
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">{t.cancel}</button>
        <button onClick={() => name.trim() && onSave(name.trim(), flag)} disabled={!name.trim()} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors">{t.save}</button>
      </div>
    </div>
  )
}

function NameForm({ initial, label, onSave, onCancel, t }) {
  const [name, setName] = useState(initial?.name ?? '')
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <input
          autoFocus
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && name.trim() && onSave(name.trim())}
        />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">{t.cancel}</button>
        <button onClick={() => name.trim() && onSave(name.trim())} disabled={!name.trim()} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors">{t.save}</button>
      </div>
    </div>
  )
}

function POIForm({ initial, onSave, onCancel, t }) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    address: initial?.address ?? '',
    coordinates: initial?.coordinates ?? null,
  })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const valid = form.name.trim() && form.address.trim()

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{t.poiName} *</label>
        <input
          autoFocus
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{t.poiDescription}</label>
        <textarea
          rows={2}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">{t.poiAddress} *</label>
        <PhotonSearch
          value={form.address}
          placeholder={t.poiAddressHint}
          onChange={(addr, coords) => setForm((f) => ({ ...f, address: addr, coordinates: coords }))}
          onSelect={({ address, coordinates }) => setForm((f) => ({ ...f, address, coordinates }))}
        />
        {form.coordinates ? (
          <p className="mt-1.5 flex items-center gap-1 text-xs text-emerald-600">
            <CheckCircle2 size={11} />{t.coordinatesSaved}
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-400">{t.poiAddressHint}</p>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <button onClick={onCancel} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">{t.cancel}</button>
        <button onClick={() => valid && onSave(form)} disabled={!valid} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors">{t.save}</button>
      </div>
    </div>
  )
}

// ── Panel helpers ─────────────────────────────────────────────

function PanelHeader({ title, count, onAdd, addLabel }) {
  return (
    <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
      <div>
        <span className="text-sm font-semibold text-slate-700">{title}</span>
        {count !== undefined && (
          <span className="ms-2 text-xs text-slate-400">({count})</span>
        )}
      </div>
      {onAdd && (
        <button onClick={onAdd} className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 transition-colors px-2 py-1 rounded-lg hover:bg-brand-50">
          <Plus size={13} />{addLabel}
        </button>
      )}
    </div>
  )
}

function ListItem({ label, sub, selected, onClick, onEdit, onDelete }) {
  return (
    <li>
      <button
        onClick={onClick}
        className={`w-full text-start px-4 py-3 flex items-center gap-2.5 transition-colors group ${
          selected ? 'bg-brand-50 border-e-2 border-brand-500' : 'hover:bg-slate-50'
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-medium truncate ${selected ? 'text-brand-700' : 'text-slate-700'}`}>{label}</div>
          {sub && <div className="text-xs text-slate-400 truncate">{sub}</div>}
        </div>
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          {onEdit && (
            <button onClick={(e) => { e.stopPropagation(); onEdit() }} className="p-1 rounded text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
              <Pencil size={12} />
            </button>
          )}
          {onDelete && (
            <button onClick={(e) => { e.stopPropagation(); onDelete() }} className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
              <Trash2 size={12} />
            </button>
          )}
        </div>
        {selected && <ChevronRight size={13} className="text-brand-400 flex-shrink-0" />}
      </button>
    </li>
  )
}

function EmptyPanel({ icon: Icon, text, hint }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mb-2">
        <Icon size={18} className="text-slate-400" />
      </div>
      <p className="text-sm font-medium text-slate-500">{text}</p>
      {hint && <p className="text-xs text-slate-400 mt-0.5">{hint}</p>}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────

export default function ZonesPage({ store, t }) {
  const { countries, addCountry, updateCountry, deleteCountry, addZone, updateZone, deleteZone, addPOI, updatePOI, deletePOI, reorderPOIs } = store

  const [selectedCountryId, setSelectedCountryId] = useState(countries[0]?.id ?? null)
  const [selectedZoneId, setSelectedZoneId] = useState(null)
  const [modal, setModal] = useState(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)
  const dragFromIndex = useRef(null)

  const selectedCountry = countries.find((c) => c.id === selectedCountryId) ?? null
  const selectedZone = selectedCountry?.zones.find((z) => z.id === selectedZoneId) ?? null

  const closeModal = () => setModal(null)

  const confirmDelete = (name, onConfirm) => {
    if (window.confirm(t.confirmDelete(name))) onConfirm()
  }

  // Country selection — also reset zone selection
  function selectCountry(id) {
    setSelectedCountryId(id)
    setSelectedZoneId(null)
  }

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden">

      {/* ── Panel 1: Countries ── */}
      <div className="w-52 xl:w-60 bg-white border-e border-slate-200 flex flex-col flex-shrink-0">
        <PanelHeader
          title={t.countries}
          count={countries.length}
          onAdd={() => setModal({ type: 'addCountry' })}
          addLabel={t.addCountry}
        />
        {countries.length === 0
          ? <EmptyPanel icon={Globe} text={t.noCountries} hint={t.noCountriesHint} />
          : (
            <ul className="flex-1 overflow-y-auto divide-y divide-slate-50">
              {countries.map((c) => (
                <ListItem
                  key={c.id}
                  label={`${c.flag ? c.flag + ' ' : ''}${c.name}`}
                  sub={t.zoneCount(c.zones.length)}
                  selected={selectedCountryId === c.id}
                  onClick={() => selectCountry(c.id)}
                  onEdit={() => setModal({ type: 'editCountry', data: c })}
                  onDelete={() => confirmDelete(c.name, () => {
                    deleteCountry(c.id)
                    if (selectedCountryId === c.id) { setSelectedCountryId(null); setSelectedZoneId(null) }
                  })}
                />
              ))}
            </ul>
          )
        }
      </div>

      {/* ── Panel 2: Zones ── */}
      <div className="w-52 xl:w-60 bg-white border-e border-slate-200 flex flex-col flex-shrink-0">
        {!selectedCountry ? (
          <EmptyPanel icon={Layers} text={t.selectCountryToView} />
        ) : (
          <>
            <PanelHeader
              title={selectedCountry.name}
              count={selectedCountry.zones.length}
              onAdd={() => setModal({ type: 'addZone' })}
              addLabel={t.addZone}
            />
            {selectedCountry.zones.length === 0
              ? <EmptyPanel icon={MapPin} text={t.noZones} hint={t.noZonesHint} />
              : (
                <ul className="flex-1 overflow-y-auto divide-y divide-slate-50">
                  {selectedCountry.zones.map((z) => (
                    <ListItem
                      key={z.id}
                      label={z.name}
                      sub={t.poiCount(z.pois.length)}
                      selected={selectedZoneId === z.id}
                      onClick={() => setSelectedZoneId(z.id)}
                      onEdit={() => setModal({ type: 'editZone', data: z })}
                      onDelete={() => confirmDelete(z.name, () => {
                        deleteZone(selectedCountryId, z.id)
                        if (selectedZoneId === z.id) setSelectedZoneId(null)
                      })}
                    />
                  ))}
                </ul>
              )
            }
          </>
        )}
      </div>

      {/* ── Panel 3: POIs ── */}
      <div className="flex-1 bg-slate-50 flex flex-col min-w-0">
        {!selectedZone ? (
          <div className="flex-1 flex items-center justify-center">
            <EmptyPanel icon={MapPin} text={t.selectZoneToView} />
          </div>
        ) : (
          <>
            <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between flex-shrink-0">
              <div>
                <h2 className="text-sm font-semibold text-slate-800">{selectedZone.name}</h2>
                <p className="text-xs text-slate-400">{t.poiCount(selectedZone.pois.length)}</p>
              </div>
              <button
                onClick={() => setModal({ type: 'addPOI' })}
                className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
              >
                <Plus size={14} />{t.addPOI}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {selectedZone.pois.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <EmptyPanel icon={Plus} text={t.noPOIs} hint={t.noPOIsHint} />
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {selectedZone.pois.map((poi, index) => (
                    <div
                      key={poi.id}
                      draggable
                      onDragStart={() => { dragFromIndex.current = index }}
                      onDragEnter={() => setDragOverIndex(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDragEnd={() => {
                        if (dragFromIndex.current !== null && dragOverIndex !== null && dragFromIndex.current !== dragOverIndex) {
                          reorderPOIs(selectedCountryId, selectedZoneId, dragFromIndex.current, dragOverIndex)
                        }
                        dragFromIndex.current = null
                        setDragOverIndex(null)
                      }}
                      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOverIndex(null) }}
                      className={`bg-white rounded-xl border p-4 shadow-sm transition-all group cursor-grab active:cursor-grabbing active:opacity-50 ${
                        dragOverIndex === index
                          ? 'border-brand-400 ring-2 ring-brand-200 shadow-md'
                          : 'border-slate-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 flex-1 min-w-0">
                          <GripVertical size={14} className="text-slate-300 flex-shrink-0 mt-0.5 group-hover:text-slate-400 transition-colors" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-semibold text-slate-800 text-sm truncate">{poi.name}</h3>
                              {poi.coordinates && <CheckCircle2 size={11} className="text-emerald-400 flex-shrink-0" />}
                            </div>
                            {poi.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{poi.description}</p>}
                            <div className="flex items-center gap-1 mt-2">
                              <MapPin size={10} className="text-slate-400 flex-shrink-0" />
                              <span className="text-xs text-slate-400 truncate">{poi.address}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <button onClick={() => setModal({ type: 'editPOI', data: poi })} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"><Pencil size={12} /></button>
                          <button onClick={() => confirmDelete(poi.name, () => deletePOI(selectedCountryId, selectedZoneId, poi.id))} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={12} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── Modals ── */}
      <Modal isOpen={modal?.type === 'addCountry'} onClose={closeModal} title={t.addCountry}>
        <CountryForm t={t} onSave={(name, flag) => { addCountry(name, flag); closeModal() }} onCancel={closeModal} />
      </Modal>

      <Modal isOpen={modal?.type === 'editCountry'} onClose={closeModal} title={t.editCountry}>
        <CountryForm t={t} initial={modal?.data} onSave={(name, flag) => { updateCountry(modal.data.id, name, flag); closeModal() }} onCancel={closeModal} />
      </Modal>

      <Modal isOpen={modal?.type === 'addZone'} onClose={closeModal} title={t.addZone}>
        <NameForm t={t} label={t.zoneName} onSave={(name) => { addZone(selectedCountryId, name); closeModal() }} onCancel={closeModal} />
      </Modal>

      <Modal isOpen={modal?.type === 'editZone'} onClose={closeModal} title={t.editZone}>
        <NameForm t={t} label={t.zoneName} initial={modal?.data} onSave={(name) => { updateZone(selectedCountryId, modal.data.id, name); closeModal() }} onCancel={closeModal} />
      </Modal>

      <Modal isOpen={modal?.type === 'addPOI'} onClose={closeModal} title={t.addPOI}>
        <POIForm t={t} onSave={(poi) => { addPOI(selectedCountryId, selectedZoneId, poi); closeModal() }} onCancel={closeModal} />
      </Modal>

      <Modal isOpen={modal?.type === 'editPOI'} onClose={closeModal} title={t.editPOI}>
        <POIForm t={t} initial={modal?.data} onSave={(poi) => { updatePOI(selectedCountryId, selectedZoneId, modal.data.id, poi); closeModal() }} onCancel={closeModal} />
      </Modal>
    </div>
  )
}
