import { useState, useEffect } from 'react'
import { useAppStore } from './store'
import { useT } from './i18n'
import Header from './components/Header'
import ZonesPage from './components/ZonesPage'
import CalculatorPage from './components/CalculatorPage'
import SettingsModal from './components/SettingsModal'
import HelpModal from './components/HelpModal'

export default function App() {
  const store = useAppStore()
  const { language, setLanguage } = store
  const t = useT(language)
  const [page, setPage] = useState('calculator')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      <Header
        page={page}
        setPage={setPage}
        language={language}
        setLanguage={setLanguage}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        tripName={store.settings.tripName || t.tripNameDefault}
        t={t}
      />
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className={page === 'calculator' ? 'flex flex-col flex-1 overflow-hidden' : 'hidden'}>
          <CalculatorPage store={store} t={t} language={language} />
        </div>
        <div className={page === 'zones' ? 'flex flex-col flex-1 overflow-hidden' : 'hidden'}>
          <ZonesPage store={store} t={t} language={language} />
        </div>
      </div>
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        store={store}
        t={t}
      />
      <HelpModal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        t={t}
      />
    </div>
  )
}
