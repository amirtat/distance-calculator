export const TRANSLATIONS = {
  he: {
    appTitle: 'מחשבון מרחקים',
    tagline: 'רומניה 2026',
    calculator: 'מחשבון',
    manageZones: 'ניהול מקומות',
    settings: 'הגדרות',

    startingPoint: 'נקודת מוצא',
    startingPointPlaceholder: 'כתובת (למשל: Hotel Aro Palace, Brașov, Romania)',
    travelMode: 'אמצעי תחבורה',
    filterByCountry: 'מדינה',
    filterByZone: 'אזור',
    allCountries: 'כל המדינות',
    allZones: 'כל האזורים',
    calculate: 'חשב מרחקים',
    calculating: 'מחשב...',
    refreshAll: 'רענן הכל',

    modeCar: 'רכב',
    modeWalking: 'הליכה',
    modeBicycle: 'אופניים',

    colName: 'מקום',
    colDescription: 'תיאור',
    colCountry: 'מדינה',
    colZone: 'אזור',
    colDistance: 'מרחק',
    colTime: 'זמן נסיעה',

    km: 'ק"מ',
    min: "דק'",
    hour: "ש'",

    // Countries
    countries: 'מדינות',
    addCountry: 'הוסף מדינה',
    editCountry: 'ערוך מדינה',
    countryName: 'שם המדינה',
    noCountries: 'עדיין אין מדינות',
    noCountriesHint: 'הוסף את המדינה הראשונה',
    zoneCount: (n) => `${n} ${n === 1 ? 'אזור' : 'אזורים'}`,
    selectCountryToView: 'בחר מדינה',

    // Zones
    zones: 'אזורים',
    addZone: 'הוסף אזור',
    editZone: 'ערוך אזור',
    zoneName: 'שם האזור',
    noZones: 'עדיין אין אזורים',
    noZonesHint: 'הוסף את האזור הראשון',
    poiCount: (n) => `${n} ${n === 1 ? 'מקום' : 'מקומות'}`,
    selectZoneToView: 'בחר אזור',

    // POIs
    pointsOfInterest: 'נקודות עניין',
    addPOI: 'הוסף מקום',
    editPOI: 'ערוך מקום',
    poiName: 'שם',
    poiDescription: 'תיאור',
    poiAddress: 'כתובת',
    poiAddressHint: 'כפי שתחפש בגוגל מפות',
    noPOIs: 'אין מקומות באזור זה',
    noPOIsHint: 'לחץ על הוסף מקום',
    coordinatesSaved: 'מיקום אומת',

    pleaseEnterOrigin: 'יש להכניס נקודת מוצא',
    noData: 'אין נתונים. הוסף מקומות תחילה.',
    geocodeError: (addr) => `לא נמצאה הכתובת: "${addr}"`,
    routeError: (name) => `שגיאה בחישוב מסלול אל: "${name}"`,
    cached: 'שמור',

    save: 'שמור',
    cancel: 'בטל',
    delete: 'מחק',
    confirmDelete: (name) => `למחוק את "${name}"?`,

    clearRouteCache: 'נקה מרחקים שמורים',

    // Trip name
    tripNameLabel: 'שם הטיול',
    tripNameDefault: 'הטיול שלי',
    tripNamePlaceholder: 'למשל: הטיול שלי',

    // Help modal
    helpTitle: 'עזרה ומידע',
    helpTabCalculator: 'מחשבון',
    helpTabZones: 'ניהול מקומות',
    helpTabSettings: 'הגדרות',
    helpCalculator: [
      { q: 'למה כפתור החישוב לא פעיל?', a: 'יש לבחור מדינה מהרשימה לפני שניתן לחשב מרחקים.' },
      { q: 'איך פותחים חיפוש נוסף להשוואה?', a: 'לחצו על כפתור + בשורת הטאבים. כל טאב שומר את נקודת המוצא, המדינה והתוצאות שלו.' },
      { q: 'איך ממיינים את הטבלה?', a: 'לחצו על כותרת עמודה (מקום, אזור, מרחק, זמן) כדי למיין. לחיצה נוספת מחליפה כיוון.' },
      { q: 'מקום לא נמצא בחיפוש. מה עושים?', a: 'חפשו את המקום בגוגל מפות, העתיקו את ה-URL מסרגל הכתובת, והדביקו אותו ישירות בשדה הכתובת. האפליקציה תחלץ את הקואורדינטות אוטומטית.' },
      { q: 'מה המשמעות של "שמור" בצד התוצאה?', a: 'תוצאה מסומנת כ"שמור" כאשר המרחק נלקח ממטמון (cache) ולא חושב מחדש. ניתן לאפס עם כפתור "רענן הכל".' },
    ],
    helpZones: [
      { q: 'מה ההיררכיה של הנתונים?', a: 'מדינות ← אזורים ← מקומות. כל מקום שייך לאזור, וכל אזור שייך למדינה.' },
      { q: 'איך משנים את סדר המקומות?', a: 'גררו את סמל שש הנקודות שבצד שמאל של הכרטיס למיקום הרצוי.' },
      { q: 'איך מוסיפים מקום שגוגל לא מוצא?', a: 'צרו את המקום, חפשו אותו בגוגל מפות, העתיקו את ה-URL מסרגל הכתובת, והדביקו אותו בשדה הכתובת. האפליקציה תחלץ קואורדינטות ישירות.' },
      { q: 'מה ההבדל בין כתובת לקואורדינטות?', a: 'כתובת היא טקסט לחיפוש. כשמדביקים קישור גוגל מפות — האפליקציה מאמתת את המיקום ושומרת קואורדינטות מדויקות (מוצג בירוק).' },
    ],
    helpSettings: [
      { q: 'איך עובדים סף הצבעים?', a: 'ירוק = עד X דקות, אדום = מעל Y דקות, צהוב = ביניהם. ניתן לשנות את X ו-Y.' },
      { q: 'מה עושה ייצוא נתונים?', a: 'מוריד קובץ JSON עם כל המדינות, האזורים, המקומות וההגדרות. מומלץ לגבות לפני שינויים גדולים.' },
      { q: 'איך משחזרים נתונים?', a: 'לחצו על "ייבא נתונים" ובחרו קובץ JSON שיוצא קודם לכן. הנתונים הקיימים יוחלפו.' },
      { q: 'איפה הנתונים נשמרים?', a: 'הנתונים נשמרים בדפדפן שלכם (localStorage). הם לא נשלחים לשום שרת. ייצוא ל-JSON מאפשר שמירה חיצונית.' },
    ],

    // Calculator tabs
    newTab: 'חיפוש חדש',
    searchN: (n) => `חיפוש ${n}`,
    selectCountryFirst: 'יש לבחור מדינה לפני החיפוש',
    noCountriesForSearch: 'הוסף מדינות תחילה בניהול מקומות',

    // Sort
    sortAsc: 'מיון עולה',
    sortDesc: 'מיון יורד',

    // Drag
    dragToReorder: 'גרור לשינוי סדר',

    // Settings
    settingsTitle: 'הגדרות',
    thresholds: 'סף זמן נסיעה (דקות)',
    greenLabel: 'ירוק – עד',
    yellowLabel: 'צהוב – מ-',
    yellowTo: 'עד',
    redLabel: 'אדום – מעל',
    thresholdError: 'הערך הירוק חייב להיות קטן מהאדום',
    dataManagement: 'גיבוי ושחזור',
    exportData: 'ייצא נתונים (JSON)',
    importData: 'ייבא נתונים (JSON)',
    importSuccess: 'הנתונים יובאו בהצלחה',
    importError: 'שגיאה בקובץ — ודא שהקובץ תקין',
    minutes: "דק'",
  },

  en: {
    appTitle: 'Distance Calculator',
    tagline: 'Romania 2026',
    calculator: 'Calculator',
    manageZones: 'Manage Places',
    settings: 'Settings',

    startingPoint: 'Starting Point',
    startingPointPlaceholder: 'Address (e.g. Hotel Aro Palace, Brașov, Romania)',
    travelMode: 'Travel Mode',
    filterByCountry: 'Country',
    filterByZone: 'Zone',
    allCountries: 'All Countries',
    allZones: 'All Zones',
    calculate: 'Calculate Distances',
    calculating: 'Calculating...',
    refreshAll: 'Refresh All',

    modeCar: 'Car',
    modeWalking: 'Walking',
    modeBicycle: 'Bicycle',

    colName: 'Place',
    colDescription: 'Description',
    colCountry: 'Country',
    colZone: 'Zone',
    colDistance: 'Distance',
    colTime: 'Travel Time',

    km: 'km',
    min: 'min',
    hour: 'h',

    // Countries
    countries: 'Countries',
    addCountry: 'Add Country',
    editCountry: 'Edit Country',
    countryName: 'Country Name',
    noCountries: 'No countries yet',
    noCountriesHint: 'Add your first country',
    zoneCount: (n) => `${n} zone${n !== 1 ? 's' : ''}`,
    selectCountryToView: 'Select a country',

    // Zones
    zones: 'Zones',
    addZone: 'Add Zone',
    editZone: 'Edit Zone',
    zoneName: 'Zone Name',
    noZones: 'No zones yet',
    noZonesHint: 'Add your first zone',
    poiCount: (n) => `${n} place${n !== 1 ? 's' : ''}`,
    selectZoneToView: 'Select a zone',

    // POIs
    pointsOfInterest: 'Points of Interest',
    addPOI: 'Add Place',
    editPOI: 'Edit Place',
    poiName: 'Name',
    poiDescription: 'Description',
    poiAddress: 'Address',
    poiAddressHint: 'As you would search on Google Maps',
    noPOIs: 'No places in this zone',
    noPOIsHint: 'Click Add Place to get started',
    coordinatesSaved: 'Location confirmed',

    pleaseEnterOrigin: 'Please enter a starting point',
    noData: 'No data. Add some places first.',
    geocodeError: (addr) => `Address not found: "${addr}"`,
    routeError: (name) => `Error calculating route to: "${name}"`,
    cached: 'cached',

    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    confirmDelete: (name) => `Delete "${name}"?`,

    clearRouteCache: 'Clear Saved Distances',

    // Trip name
    tripNameLabel: 'Trip Name',
    tripNameDefault: 'My Trip',
    tripNamePlaceholder: 'e.g. My Trip',

    // Help modal
    helpTitle: 'Help & Info',
    helpTabCalculator: 'Calculator',
    helpTabZones: 'Manage Places',
    helpTabSettings: 'Settings',
    helpCalculator: [
      { q: 'Why is the Calculate button disabled?', a: 'You must select a country before calculating distances.' },
      { q: 'How do I compare multiple starting points?', a: 'Click the + button in the tab bar. Each tab keeps its own origin, country, and results.' },
      { q: 'How do I sort the results table?', a: 'Click any column header (Place, Zone, Distance, Time) to sort. Click again to reverse.' },
      { q: "A place isn't found in search. What do I do?", a: 'Find the place on Google Maps, copy the URL from the address bar, and paste it into the address field. Coordinates will be extracted automatically.' },
      { q: 'What does "cached" mean next to a result?', a: 'The route was loaded from cache and not recalculated. Use Refresh All to force recalculation.' },
    ],
    helpZones: [
      { q: 'What is the data hierarchy?', a: 'Countries → Zones → Places. Each place belongs to a zone, each zone belongs to a country.' },
      { q: 'How do I reorder places?', a: 'Drag the six-dot handle on the left side of a place card to move it.' },
      { q: 'How do I add a place that search cannot find?', a: 'Create the place, find it on Google Maps, copy the URL from the address bar, and paste it into the address field. Coordinates will be extracted directly.' },
      { q: 'What is the difference between address and coordinates?', a: 'An address is plain text used for lookup. When you paste a Google Maps link, the app stores precise coordinates (shown in green).' },
    ],
    helpSettings: [
      { q: 'How do color thresholds work?', a: 'Green = up to X minutes, Red = above Y minutes, Yellow = in between. You can change X and Y.' },
      { q: 'What does Export Data do?', a: 'Downloads a JSON file with all countries, zones, places, and settings. Recommended before major changes.' },
      { q: 'How do I restore data?', a: 'Click Import Data and choose a previously exported JSON file. Existing data will be replaced.' },
      { q: 'Where is data stored?', a: 'Data is stored in your browser (localStorage). Nothing is sent to any server. Export to JSON for external backup.' },
    ],

    // Calculator tabs
    newTab: 'New Search',
    searchN: (n) => `Search ${n}`,
    selectCountryFirst: 'Please select a country before searching',
    noCountriesForSearch: 'Add countries first in Manage Places',

    // Sort
    sortAsc: 'Sort ascending',
    sortDesc: 'Sort descending',

    // Drag
    dragToReorder: 'Drag to reorder',

    // Settings
    settingsTitle: 'Settings',
    thresholds: 'Travel Time Thresholds (minutes)',
    greenLabel: 'Green – up to',
    yellowLabel: 'Yellow – from',
    yellowTo: 'to',
    redLabel: 'Red – above',
    thresholdError: 'Green value must be less than red',
    dataManagement: 'Backup & Restore',
    exportData: 'Export Data (JSON)',
    importData: 'Import Data (JSON)',
    importSuccess: 'Data imported successfully',
    importError: 'Invalid file — please check the format',
    minutes: 'min',
  },
}

export function useT(language) {
  return TRANSLATIONS[language] || TRANSLATIONS.he
}
