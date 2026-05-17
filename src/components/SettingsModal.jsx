import { useState, useRef } from 'react'
import { Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react'
import Modal from './Modal'

function ThresholdRow({ color, dotClass, bgClass, label, value, readOnly, onChange }) {
  return (
    <div className={`flex items-center gap-3 rounded-xl px-4 py-3 ${bgClass}`}>
      <span className={`w-3 h-3 rounded-full flex-shrink-0 ${dotClass}`} />
      <span className="text-sm font-medium text-slate-700 flex-1">{label}</span>
      {readOnly ? (
        <span className="text-sm font-semibold text-slate-500 w-28 text-end">{value}</span>
      ) : (
        <input
          type="number"
          min={1}
          max={999}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-20 border border-slate-300 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-700 text-center focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
        />
      )}
    </div>
  )
}

export default function SettingsModal({ isOpen, onClose, store, t }) {
  const { settings, updateSettings, exportData, importData } = store
  const [localGreen, setLocalGreen] = useState(settings.greenMax)
  const [localRed, setLocalRed] = useState(settings.redMin)
  const [localTripName, setLocalTripName] = useState(settings.tripName ?? '')
  const [importStatus, setImportStatus] = useState(null) // 'success' | 'error' | null
  const fileInputRef = useRef(null)

  const error = localGreen >= localRed

  function handleGreenChange(val) {
    setLocalGreen(val)
  }

  function handleRedChange(val) {
    setLocalRed(val)
  }

  function handleSave() {
    if (error) return
    updateSettings({ greenMax: localGreen, redMin: localRed, tripName: localTripName.trim() || null })
    onClose()
  }

  function handleClose() {
    // reset local state on close without saving
    setLocalGreen(settings.greenMax)
    setLocalRed(settings.redMin)
    setLocalTripName(settings.tripName ?? '')
    setImportStatus(null)
    onClose()
  }

  async function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await importData(file)
      setImportStatus('success')
      // reset file input
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch {
      setImportStatus('error')
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const yellowLabel = error
    ? '—'
    : `${localGreen} – ${localRed} ${t.minutes}`

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={t.settingsTitle}>
      <div className="space-y-6">

        {/* Trip name */}
        <section>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            {t.tripNameLabel}
          </h3>
          <input
            type="text"
            value={localTripName}
            onChange={(e) => setLocalTripName(e.target.value)}
            placeholder={t.tripNamePlaceholder}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </section>

        <div className="border-t border-slate-100" />

        {/* Thresholds */}
        <section>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            {t.thresholds}
          </h3>
          <div className="space-y-2">
            <ThresholdRow
              color="green"
              dotClass="bg-emerald-500"
              bgClass="bg-emerald-50"
              label={`${t.greenLabel} X ${t.minutes}`}
              value={localGreen}
              onChange={handleGreenChange}
            />
            <ThresholdRow
              color="yellow"
              dotClass="bg-amber-500"
              bgClass="bg-amber-50"
              label={`${t.yellowLabel} … ${t.yellowTo} …`}
              value={yellowLabel}
              readOnly
            />
            <ThresholdRow
              color="red"
              dotClass="bg-red-500"
              bgClass="bg-red-50"
              label={`${t.redLabel} X ${t.minutes}`}
              value={localRed}
              onChange={handleRedChange}
            />
          </div>

          {error && (
            <div className="mt-2 flex items-center gap-2 text-sm text-red-600">
              <AlertCircle size={14} />
              {t.thresholdError}
            </div>
          )}
        </section>

        <div className="border-t border-slate-100" />

        {/* Export / Import */}
        <section>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            {t.dataManagement}
          </h3>
          <div className="space-y-2">
            <button
              onClick={exportData}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
            >
              <Download size={16} className="text-brand-500" />
              {t.exportData}
            </button>

            <label className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer">
              <Upload size={16} className="text-brand-500" />
              {t.importData}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleImport}
              />
            </label>

            {importStatus === 'success' && (
              <div className="flex items-center gap-2 text-sm text-emerald-600">
                <CheckCircle2 size={14} />
                {t.importSuccess}
              </div>
            )}
            {importStatus === 'error' && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle size={14} />
                {t.importError}
              </div>
            )}
          </div>
        </section>

        {/* Footer buttons */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            disabled={error}
            className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {t.save}
          </button>
        </div>
      </div>
    </Modal>
  )
}
