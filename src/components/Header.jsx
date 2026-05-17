import { MapPin, Settings, Calculator, Globe, SlidersHorizontal, HelpCircle } from 'lucide-react'

export default function Header({ page, setPage, language, setLanguage, onOpenSettings, onOpenHelp, tripName, t }) {
  return (
    <header className="bg-slate-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center shadow-md">
              <MapPin size={18} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-white leading-tight text-sm sm:text-base">
                {t.appTitle}
              </div>
              <div className="text-slate-400 text-xs">{tripName}</div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex items-center gap-1">
            <button
              onClick={() => setPage('calculator')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                page === 'calculator'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Calculator size={15} />
              <span className="hidden sm:inline">{t.calculator}</span>
            </button>
            <button
              onClick={() => setPage('zones')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                page === 'zones'
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings size={15} />
              <span className="hidden sm:inline">{t.manageZones}</span>
            </button>

            {/* Help */}
            <button
              onClick={onOpenHelp}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 text-sm font-medium transition-all"
              title={t.helpTitle}
            >
              <HelpCircle size={15} />
            </button>

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 text-sm font-medium transition-all"
              title={t.settings}
            >
              <SlidersHorizontal size={15} />
              <span className="hidden sm:inline">{t.settings}</span>
            </button>

            {/* Language toggle */}
            <button
              onClick={() => setLanguage(language === 'he' ? 'en' : 'he')}
              className="flex items-center gap-1.5 ms-1 px-3 py-2 rounded-lg border border-white/20 text-slate-300 hover:text-white hover:border-white/40 text-sm font-medium transition-all"
              title={language === 'he' ? 'Switch to English' : 'עברית'}
            >
              <Globe size={14} />
              {language === 'he' ? 'EN' : 'עב'}
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
