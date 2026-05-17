import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import Modal from './Modal'

function FAQ({ items }) {
  const [open, setOpen] = useState(null)
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div key={i} className="border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors text-start"
          >
            <span>{item.q}</span>
            {open === i ? <ChevronUp size={15} className="flex-shrink-0 text-slate-400" /> : <ChevronDown size={15} className="flex-shrink-0 text-slate-400" />}
          </button>
          {open === i && (
            <div className="px-4 py-3 text-sm text-slate-600 bg-slate-50 border-t border-slate-100 leading-relaxed">
              {item.a}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function HelpModal({ isOpen, onClose, t }) {
  const tabs = [
    { key: 'calculator', label: t.helpTabCalculator, items: t.helpCalculator },
    { key: 'zones', label: t.helpTabZones, items: t.helpZones },
    { key: 'settings', label: t.helpTabSettings, items: t.helpSettings },
  ]
  const [activeTab, setActiveTab] = useState('calculator')
  const current = tabs.find((tab) => tab.key === activeTab)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t.helpTitle}>
      {/* Tab bar */}
      <div className="flex gap-1 mb-5 border-b border-slate-200 -mx-1 px-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 text-sm font-medium rounded-t-lg transition-colors -mb-px border-b-2 ${
              activeTab === tab.key
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <FAQ items={current.items} />
    </Modal>
  )
}
