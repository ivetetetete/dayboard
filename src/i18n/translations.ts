import type { Language } from '../types'

export const LOCALE_MAP: Record<Language, string> = {
  es: 'es-ES',
  ca: 'ca-ES',
  en: 'en-US',
}

export interface Translations {
  appTagline: string
  editBoard: string
  doneEditing: string
  customize: string
  addWidget: string
  dragHint: string
  emptyBoardTitle: string
  emptyBoardSubtitle: string
  // Customize drawer
  customizeTitle: string
  tabStyle: string
  tabLayout: string
  tabWidgets: string
  paletteLabel: string
  customAccentLabel: string
  resetAccent: string
  cardStyleLabel: string
  cardSolid: string
  cardGlass: string
  cardOutlined: string
  radiusLabel: string
  radiusSharp: string
  radiusRounded: string
  radiusPill: string
  bgStyleLabel: string
  bgPlain: string
  bgGradient: string
  bgDots: string
  fontLabel: string
  fontModern: string
  fontEditorial: string
  layoutPresetsLabel: string
  presetBalanced: string
  presetFocus: string
  presetCompact: string
  columnsLabel: string
  densityLabel: string
  densityCompact: string
  densityNormal: string
  densitySpacious: string
  addWidgetsLabel: string
  searchWidgetsPlaceholder: string
  noWidgetsFound: string
  widgetAlreadyAdded: string
  dataLabel: string
  exportConfig: string
  importConfig: string
  installApp: string
  resetBoard: string
  resetConfirm: string
  importSuccess: string
  importError: string
  // Widget names & descriptions
  widgetClock: string
  widgetClockDesc: string
  widgetTodo: string
  widgetTodoDesc: string
  widgetCalendar: string
  widgetCalendarDesc: string
  widgetWeather: string
  widgetWeatherDesc: string
  widgetNotes: string
  widgetNotesDesc: string
  widgetPomodoro: string
  widgetPomodoroDesc: string
  widgetBookmarks: string
  widgetBookmarksDesc: string
  widgetHabits: string
  widgetHabitsDesc: string
  widgetCountdown: string
  widgetCountdownDesc: string
  widgetPhoto: string
  widgetPhotoDesc: string
  widgetQuote: string
  widgetQuoteDesc: string
  widgetSpotify: string
  widgetSpotifyDesc: string
  widgetSearch: string
  widgetSearchDesc: string
  widgetMood: string
  widgetMoodDesc: string
  widgetPet: string
  widgetPetDesc: string
  // Notes widget
  notesPlaceholder: string
  clearNotes: string
  // Pomodoro widget
  focusMode: string
  shortBreak: string
  longBreak: string
  start: string
  pause: string
  reset: string
  pomodoroSettingsTitle: string
  focusMinutesLabel: string
  shortBreakMinutesLabel: string
  longBreakMinutesLabel: string
  soundLabel: string
  // Bookmarks widget
  bookmarkTitlePlaceholder: string
  bookmarkUrlPlaceholder: string
  bookmarkIconPlaceholder: string
  uploadIcon: string
  bookmarksEmpty: string
  addBookmark: string
  // Habits widget
  habitPlaceholder: string
  habitsEmpty: string
  // Countdown widget
  countdownTitlePlaceholder: string
  countdownTimeOptional: string
  unitDays: string
  unitHours: string
  unitMinutes: string
  unitSeconds: string
  daysLeft: (n: number) => string
  countdownToday: string
  countdownPassed: (n: number) => string
  countdownEmpty: string
  addCountdown: string
  // Photo widget
  uploadPhoto: string
  selectFolder: string
  pauseSlideshow: string
  playSlideshow: string
  photoCaptionPlaceholder: string
  photoEmpty: string
  removePhoto: string
  // Pomodoro fullscreen
  enterFullscreen: string
  exitFullscreen: string
  // Standard widget settings modal titles
  weatherSettingsTitle: string
  bookmarksSettingsTitle: string
  habitsSettingsTitle: string
  countdownSettingsTitle: string
  photoSettingsTitle: string
  quoteSettingsTitle: string
  notesSettingsTitle: string
  temperatureUnitLabel: string
  slideshowLabel: string
  manageItemsLabel: string
  // Spotify widget
  spotifySettingsTitle: string
  spotifyClientIdLabel: string
  spotifyClientIdPlaceholder: string
  spotifyRedirectUriLabel: string
  spotifyConnect: string
  spotifyDisconnect: string
  spotifyConnected: string
  spotifyNotConnected: string
  spotifyConnectCta: string
  spotifyNothingPlaying: string
  spotifyLastPlayed: string
  spotifyNowPlaying: string
  spotifyPaused: string
  spotifyCopied: string
  spotifyCopy: string
  spotifyAuthError: string
  // Search widget
  searchSettingsTitle: string
  searchPlaceholder: (engine: string) => string
  searchEngineLabel: string
  searchOpenNewTabLabel: string
  searchBoardContentLabel: string
  searchBoardBookmarks: string
  searchBoardTodos: string
  searchOpenUrl: string
  searchOnEngine: (engine: string) => string
  // Mood widget
  moodSettingsTitle: string
  moodPrompt: string
  moodNotePlaceholder: string
  moodWeekSummary: string
  moodHistoryLabel: string
  moodHistoryEmpty: string
  moodClearHistory: string
  moodLoggedDays: (count: number) => string
  moodLevel1: string
  moodLevel2: string
  moodLevel3: string
  moodLevel4: string
  moodLevel5: string
  moodSave: string
  moodSaved: string
  moodEdit: string
  // Pet widget
  petSettingsTitle: string
  petChooseLabel: string
  petLanaDesc: string
  petOlafDesc: string
  petActionPet: string
  petActionFeed: string
  petActionPlay: string
  petActionSleep: string
  petActionWake: string
  petStatHunger: string
  petStatHappiness: string
  petStatEnergy: string
  petLevel: (lvl: number) => string
  petSleepingStatus: string
  petTapHint: string
  // Quote widget
  customQuotePlaceholder: string
  useDailyQuote: string
  writeOwnQuote: string
  nextQuote: string
  // Widget actions
  sizeLabel: string
  widthLabel: string
  heightLabel: string
  resizeHandleHint: string
  dragHandleHint: string
  removeWidget: string
  renamePlaceholder: string
  // Clock widget
  goodMorning: string
  goodAfternoon: string
  goodEvening: string
  yourNamePlaceholder: string
  format24h: string
  format12h: string
  seconds: string
  clockSettingsTitle: string
  clockFormatLabel: string
  clockSecondsLabel: string
  clockGreetingLabel: string
  clockDateLabel: string
  clockStyleLabel: string
  clockStyleDigital: string
  clockStyleClean: string
  clockStyleMinimal: string
  openMenu: string
  languageLabel: string
  close: string
  // Todo widget
  todoPlaceholder: string
  add: string
  filterAll: string
  filterActive: string
  filterDone: string
  clearCompleted: string
  todoEmpty: string
  tasksCompleted: (done: number, total: number) => string
  // Calendar widget
  today: string
  eventsFor: string
  eventPlaceholder: string
  noEventsDay: string
  addEvent: string
  newEventButton: string
  eventCount: (n: number) => string
  // Quick-action modals for compact widgets
  expandView: string
  notesEditorTitle: string
  todoModalTitle: string
  moodLogTitle: string
  weatherDetailsTitle: string
  searchModalTitle: string
  // Weather widget
  searchCityPlaceholder: string
  changeCity: string
  feelsLike: string
  humidity: string
  wind: string
  forecast3Days: string
  weatherLoading: string
  weatherError: string
  retry: string
  noCitiesFound: string
  weatherCodes: Record<number, string>
}

export const translations: Record<Language, Translations> = {
  es: {
    appTagline: 'Tu espacio diario',
    editBoard: 'Organizar',
    doneEditing: 'Listo',
    customize: 'Personalizar',
    addWidget: 'Añadir widget',
    dragHint: 'Arrastra los widgets para reordenarlos o cambia su tamaño',
    emptyBoardTitle: 'Tu tablero está vacío',
    emptyBoardSubtitle: 'Añade widgets desde el panel de personalización para empezar.',
    customizeTitle: 'Personalizar tablero',
    tabStyle: 'Paleta y estilo',
    tabLayout: 'Organización',
    tabWidgets: 'Widgets y datos',
    paletteLabel: 'Paleta de colores',
    customAccentLabel: 'Color de acento propio',
    resetAccent: 'Usar el de la paleta',
    cardStyleLabel: 'Estilo de tarjetas',
    cardSolid: 'Sólido',
    cardGlass: 'Cristal',
    cardOutlined: 'Borde limpio',
    radiusLabel: 'Esquinas',
    radiusSharp: 'Suaves',
    radiusRounded: 'Redondeadas',
    radiusPill: 'Muy suaves',
    bgStyleLabel: 'Fondo',
    bgPlain: 'Liso',
    bgGradient: 'Degradado',
    bgDots: 'Puntos',
    fontLabel: 'Tipografía',
    fontModern: 'Moderna',
    fontEditorial: 'Editorial',
    layoutPresetsLabel: 'Diseños rápidos',
    presetBalanced: 'Equilibrado',
    presetFocus: 'Enfoque',
    presetCompact: 'Compacto',
    columnsLabel: 'Columnas en escritorio',
    densityLabel: 'Espaciado',
    densityCompact: 'Compacto',
    densityNormal: 'Normal',
    densitySpacious: 'Amplio',
    addWidgetsLabel: 'Añadir widgets',
    searchWidgetsPlaceholder: 'Buscar widget...',
    noWidgetsFound: 'No hay widgets que coincidan',
    widgetAlreadyAdded: 'Añadido',
    dataLabel: 'Copia y compartir',
    exportConfig: 'Exportar JSON',
    importConfig: 'Importar JSON',
    installApp: 'Instalar app',
    resetBoard: 'Restaurar tablero',
    resetConfirm: '¿Seguro que quieres restaurar el tablero inicial?',
    importSuccess: 'Configuración importada correctamente',
    importError: 'El archivo no es válido',
    widgetClock: 'Reloj',
    widgetClockDesc: 'Hora en vivo, fecha y saludo personal',
    widgetTodo: 'Tareas',
    widgetTodoDesc: 'Lista rápida con progreso y filtros',
    widgetCalendar: 'Calendario',
    widgetCalendarDesc: 'Vista mensual con recordatorios por día',
    widgetWeather: 'Clima',
    widgetWeatherDesc: 'Tiempo actual y previsión de 3 días',
    widgetNotes: 'Notas rápidas',
    widgetNotesDesc: 'Bloc limpio para ideas y recados al vuelo',
    widgetPomodoro: 'Pomodoro',
    widgetPomodoroDesc: 'Temporizador de enfoque y descansos',
    widgetBookmarks: 'Accesos rápidos',
    widgetBookmarksDesc: 'Tus webs favoritas siempre a un clic',
    widgetHabits: 'Hábitos',
    widgetHabitsDesc: 'Seguimiento semanal de rutinas diarias',
    widgetCountdown: 'Cuenta atrás',
    widgetCountdownDesc: 'Días que faltan para fechas especiales',
    widgetPhoto: 'Marco de foto',
    widgetPhotoDesc: 'Tus fotos o moodboard en el tablero',
    widgetQuote: 'Frase del día',
    widgetQuoteDesc: 'Inspiración diaria o tu propia intención',
    widgetSpotify: 'Spotify',
    widgetSpotifyDesc: 'Lo que estás escuchando en tiempo real',
    widgetSearch: 'Búsqueda rápida',
    widgetSearchDesc: 'Busca en la web y filtra tus marcadores y tareas',
    widgetMood: 'Estado de ánimo',
    widgetMoodDesc: 'Registra cómo te sientes cada día y ve tu semana',
    widgetPet: 'Mascota (Lana & Olaf)',
    widgetPetDesc: 'Cuida y juega con Lana la gata o Olaf el perro',
    notesPlaceholder: 'Escribe una nota rápida, idea o recado...',
    clearNotes: 'Vaciar',
    focusMode: 'Enfoque',
    shortBreak: 'Descanso',
    longBreak: 'Pausa larga',
    start: 'Iniciar',
    pause: 'Pausar',
    reset: 'Reiniciar',
    pomodoroSettingsTitle: 'Ajustes del Pomodoro',
    focusMinutesLabel: 'Enfoque (min)',
    shortBreakMinutesLabel: 'Descanso (min)',
    longBreakMinutesLabel: 'Pausa larga (min)',
    soundLabel: 'Aviso sonoro al terminar',
    bookmarkTitlePlaceholder: 'Nombre (ej. Spotify)',
    bookmarkUrlPlaceholder: 'URL (ej. spotify.com)',
    bookmarkIconPlaceholder: 'URL de imagen (opcional)',
    uploadIcon: 'Subir icono',
    bookmarksEmpty: 'Añade tus webs favoritas',
    addBookmark: 'Añadir enlace',
    habitPlaceholder: 'Nuevo hábito (ej. Leer 15 min)...',
    habitsEmpty: 'Crea tu primer hábito diario',
    countdownTitlePlaceholder: 'Viaje, concierto, cumple...',
    countdownTimeOptional: 'Hora (opcional)',
    unitDays: 'd',
    unitHours: 'h',
    unitMinutes: 'm',
    unitSeconds: 's',
    daysLeft: (n) => (n === 1 ? 'Falta 1 día' : `Faltan ${n} días`),
    countdownToday: '¡Es hoy!',
    countdownPassed: (n) => (n === 1 ? 'Fue hace 1 día' : `Fue hace ${n} días`),
    countdownEmpty: 'Añade una fecha especial',
    addCountdown: 'Nueva cuenta atrás',
    uploadPhoto: 'Subir foto',
    selectFolder: 'Seleccionar carpeta',
    pauseSlideshow: 'Pausar pase',
    playSlideshow: 'Reanudar pase',
    photoCaptionPlaceholder: 'Pie de foto opcional...',
    photoEmpty: 'Sube fotos o selecciona una carpeta',
    removePhoto: 'Quitar foto',
    enterFullscreen: 'Pantalla completa',
    exitFullscreen: 'Salir de pantalla completa',
    weatherSettingsTitle: 'Ajustes del clima',
    bookmarksSettingsTitle: 'Gestionar accesos rápidos',
    habitsSettingsTitle: 'Gestionar hábitos',
    countdownSettingsTitle: 'Gestionar cuentas atrás',
    photoSettingsTitle: 'Ajustes de la galería',
    quoteSettingsTitle: 'Ajustes de frase del día',
    notesSettingsTitle: 'Ajustes de notas',
    temperatureUnitLabel: 'Unidad de temperatura',
    slideshowLabel: 'Pase automático de fotos',
    manageItemsLabel: 'Elementos guardados',
    spotifySettingsTitle: 'Ajustes de Spotify',
    spotifyClientIdLabel: 'Client ID de Spotify',
    spotifyClientIdPlaceholder: 'Pega aquí tu Client ID...',
    spotifyRedirectUriLabel: 'Redirect URI (cópiala en Spotify Dashboard)',
    spotifyConnect: 'Conectar con Spotify',
    spotifyDisconnect: 'Desconectar cuenta',
    spotifyConnected: 'Conectado a Spotify',
    spotifyNotConnected: 'Conecta tu cuenta de Spotify',
    spotifyConnectCta: 'Configurar Spotify',
    spotifyNothingPlaying: 'No hay nada sonando ahora mismo',
    spotifyLastPlayed: 'Última reproducida',
    spotifyNowPlaying: 'Sonando ahora',
    spotifyPaused: 'En pausa',
    spotifyCopied: 'Copiado',
    spotifyCopy: 'Copiar',
    spotifyAuthError: 'No se pudo completar la conexión con Spotify',
    searchSettingsTitle: 'Ajustes de búsqueda',
    searchPlaceholder: (engine) => `Buscar en ${engine} o en tu tablero...`,
    searchEngineLabel: 'Motor predeterminado',
    searchOpenNewTabLabel: 'Abrir resultados en nueva pestaña',
    searchBoardContentLabel: 'Filtrar marcadores y tareas del tablero',
    searchBoardBookmarks: 'Marcadores',
    searchBoardTodos: 'Tareas',
    searchOpenUrl: 'Abrir enlace',
    searchOnEngine: (engine) => `Buscar en ${engine}`,
    moodSettingsTitle: 'Historial de ánimo',
    moodPrompt: '¿Cómo te sientes hoy?',
    moodNotePlaceholder: 'Añade una nota breve sobre hoy...',
    moodWeekSummary: 'Esta semana',
    moodHistoryLabel: 'Registros recientes',
    moodHistoryEmpty: 'Aún no hay registros guardados.',
    moodClearHistory: 'Borrar historial',
    moodLoggedDays: (count) =>
      count === 1 ? '1 día esta semana' : `${count} días esta semana`,
    moodLevel1: 'Difícil',
    moodLevel2: 'Bajo',
    moodLevel3: 'Normal',
    moodLevel4: 'Bien',
    moodLevel5: 'Genial',
    moodSave: 'Guardar',
    moodSaved: 'Guardado',
    moodEdit: 'Editar',
    petSettingsTitle: 'Cuidar mascota',
    petChooseLabel: 'Elige tu compañero',
    petLanaDesc: 'Gata atigrada de ojos verdes',
    petOlafDesc: 'Perrito blanco y esponjoso',
    petActionPet: 'Acariciar',
    petActionFeed: 'Comida',
    petActionPlay: 'Jugar',
    petActionSleep: 'Siesta',
    petActionWake: 'Despertar',
    petStatHunger: 'Comida',
    petStatHappiness: 'Felicidad',
    petStatEnergy: 'Energía',
    petLevel: (lvl) => `Nv. ${lvl}`,
    petSleepingStatus: 'Durmiendo...',
    petTapHint: 'Toca para acariciar',
    customQuotePlaceholder: 'Escribe tu frase o intención del día...',
    useDailyQuote: 'Frase diaria',
    writeOwnQuote: 'Mi frase',
    nextQuote: 'Otra frase',
    sizeLabel: 'Tamaño',
    widthLabel: 'Ancho',
    heightLabel: 'Alto',
    resizeHandleHint: 'Arrastra para cambiar el tamaño',
    dragHandleHint: 'Arrastra para mover',
    removeWidget: 'Eliminar widget',
    renamePlaceholder: 'Título del widget',
    goodMorning: 'Buenos días',
    goodAfternoon: 'Buenas tardes',
    goodEvening: 'Buenas noches',
    yourNamePlaceholder: 'Tu nombre',
    format24h: '24h',
    format12h: '12h',
    seconds: 'Segundos',
    clockSettingsTitle: 'Ajustes del reloj',
    clockFormatLabel: 'Formato de hora',
    clockSecondsLabel: 'Mostrar segundos',
    clockGreetingLabel: 'Mostrar saludo',
    clockDateLabel: 'Mostrar fecha',
    clockStyleLabel: 'Estilo visual',
    clockStyleDigital: 'Digital',
    clockStyleClean: 'Limpio',
    clockStyleMinimal: 'Minimal',
    openMenu: 'Abrir menú',
    languageLabel: 'Idioma',
    close: 'Cerrar',
    todoPlaceholder: 'Añadir nueva tarea...',
    add: 'Añadir',
    filterAll: 'Todas',
    filterActive: 'Pendientes',
    filterDone: 'Hechas',
    clearCompleted: 'Limpiar hechas',
    todoEmpty: 'Sin tareas aquí. ¡Disfruta el día!',
    tasksCompleted: (done, total) => `${done} de ${total} hechas`,
    today: 'Hoy',
    eventsFor: 'Planes para',
    eventPlaceholder: 'Nuevo recordatorio...',
    noEventsDay: 'Sin planes para este día',
    addEvent: 'Guardar',
    newEventButton: 'Añadir evento',
    eventCount: (n) => (n === 1 ? '1 evento' : `${n} eventos`),
    expandView: 'Ampliar vista',
    notesEditorTitle: 'Notas rápidas',
    todoModalTitle: 'Gestionar tareas',
    moodLogTitle: 'Registrar ánimo',
    weatherDetailsTitle: 'Detalle del clima',
    searchModalTitle: 'Búsqueda rápida',
    searchCityPlaceholder: 'Buscar ciudad (ej. Barcelona)...',
    changeCity: 'Cambiar ciudad',
    feelsLike: 'Sensación',
    humidity: 'Humedad',
    wind: 'Viento',
    forecast3Days: 'Próximos días',
    weatherLoading: 'Cargando el tiempo...',
    weatherError: 'No se pudo cargar el clima',
    retry: 'Reintentar',
    noCitiesFound: 'No se encontraron ciudades',
    weatherCodes: {
      0: 'Despejado',
      1: 'Mayormente despejado',
      2: 'Parcialmente nublado',
      3: 'Nublado',
      45: 'Niebla',
      48: 'Niebla helada',
      51: 'Llovizna ligera',
      53: 'Llovizna',
      55: 'Llovizna intensa',
      61: 'Lluvia ligera',
      63: 'Lluvia moderada',
      65: 'Lluvia fuerte',
      71: 'Nieve ligera',
      73: 'Nieve',
      75: 'Nieve intensa',
      80: 'Chubascos ligeros',
      81: 'Chubascos',
      82: 'Chubascos fuertes',
      95: 'Tormenta',
      96: 'Tormenta con granizo',
      99: 'Tormenta fuerte',
    },
  },
  ca: {
    appTagline: 'El teu espai diari',
    editBoard: 'Organitzar',
    doneEditing: 'Fet',
    customize: 'Personalitzar',
    addWidget: 'Afegir giny',
    dragHint: 'Arrossega els ginys per reordenar-los o canvia-ne la mida',
    emptyBoardTitle: 'El teu tauler és buit',
    emptyBoardSubtitle: 'Afegeix ginys des del panell de personalització per començar.',
    customizeTitle: 'Personalitzar tauler',
    tabStyle: 'Paleta i estil',
    tabLayout: 'Organització',
    tabWidgets: 'Ginys i dades',
    paletteLabel: 'Paleta de colors',
    customAccentLabel: 'Color d’accent propi',
    resetAccent: 'Usar el de la paleta',
    cardStyleLabel: 'Estil de targetes',
    cardSolid: 'Sòlid',
    cardGlass: 'Vidre',
    cardOutlined: 'Vora neta',
    radiusLabel: 'Cantonades',
    radiusSharp: 'Suaus',
    radiusRounded: 'Arrodonides',
    radiusPill: 'Molt suaus',
    bgStyleLabel: 'Fons',
    bgPlain: 'Llis',
    bgGradient: 'Degradat',
    bgDots: 'Punts',
    fontLabel: 'Tipografia',
    fontModern: 'Moderna',
    fontEditorial: 'Editorial',
    layoutPresetsLabel: 'Dissenys ràpids',
    presetBalanced: 'Equilibrat',
    presetFocus: 'Enfocament',
    presetCompact: 'Compacte',
    columnsLabel: 'Columnes a escriptori',
    densityLabel: 'Espaiat',
    densityCompact: 'Compacte',
    densityNormal: 'Normal',
    densitySpacious: 'Ampli',
    addWidgetsLabel: 'Afegir ginys',
    searchWidgetsPlaceholder: 'Cercar giny...',
    noWidgetsFound: 'Cap giny coincideix',
    widgetAlreadyAdded: 'Afegit',
    dataLabel: 'Còpia i compartir',
    exportConfig: 'Exportar JSON',
    importConfig: 'Importar JSON',
    installApp: 'Instal·lar app',
    resetBoard: 'Restaurar tauler',
    resetConfirm: 'Segur que vols restaurar el tauler inicial?',
    importSuccess: 'Configuració importada correctament',
    importError: 'El fitxer no és vàlid',
    widgetClock: 'Rellotge',
    widgetClockDesc: 'Hora en directe, data i salutació personal',
    widgetTodo: 'Tasques',
    widgetTodoDesc: 'Llista ràpida amb progrés i filtres',
    widgetCalendar: 'Calendari',
    widgetCalendarDesc: 'Vista mensual amb recordatoris per dia',
    widgetWeather: 'Temps',
    widgetWeatherDesc: 'Temps actual i previsió de 3 dies',
    widgetNotes: 'Notes ràpides',
    widgetNotesDesc: 'Bloc net per a idees i encàrrecs al vol',
    widgetPomodoro: 'Pomodoro',
    widgetPomodoroDesc: 'Temporitzador d’enfocament i descansos',
    widgetBookmarks: 'Accessos ràpids',
    widgetBookmarksDesc: 'Els teus webs preferits a un clic',
    widgetHabits: 'Hàbits',
    widgetHabitsDesc: 'Seguiment setmanal de rutines diàries',
    widgetCountdown: 'Compte enrere',
    widgetCountdownDesc: 'Dies que falten per a dates especials',
    widgetPhoto: 'Marc de foto',
    widgetPhotoDesc: 'Les teves fotos o moodboard al tauler',
    widgetQuote: 'Frase del dia',
    widgetQuoteDesc: 'Inspiració diària o la teva intenció',
    widgetSpotify: 'Spotify',
    widgetSpotifyDesc: 'El que estàs escoltant en temps real',
    widgetSearch: 'Cerca ràpida',
    widgetSearchDesc: 'Cerca a la web i filtra els teus marcadors i tasques',
    widgetMood: 'Estat d’ànim',
    widgetMoodDesc: 'Registra com et sents cada dia i consulta la setmana',
    widgetPet: 'Mascota (Lana & Olaf)',
    widgetPetDesc: 'Cuida i juga amb la Lana o l’Olaf',
    notesPlaceholder: 'Escriu una nota ràpida, idea o encàrrec...',
    clearNotes: 'Buidar',
    focusMode: 'Enfocament',
    shortBreak: 'Descans',
    longBreak: 'Pausa llarga',
    start: 'Iniciar',
    pause: 'Pausar',
    reset: 'Reiniciar',
    pomodoroSettingsTitle: 'Ajustos del Pomodoro',
    focusMinutesLabel: 'Enfocament (min)',
    shortBreakMinutesLabel: 'Descans (min)',
    longBreakMinutesLabel: 'Pausa llarga (min)',
    soundLabel: 'Avís sonor en acabar',
    bookmarkTitlePlaceholder: 'Nom (ex. Spotify)',
    bookmarkUrlPlaceholder: 'URL (ex. spotify.com)',
    bookmarkIconPlaceholder: 'URL d’imatge (opcional)',
    uploadIcon: 'Pujar icona',
    bookmarksEmpty: 'Afegeix els teus webs preferits',
    addBookmark: 'Afegir enllaç',
    habitPlaceholder: 'Nou hàbit (ex. Llegir 15 min)...',
    habitsEmpty: 'Crea el teu primer hàbit diari',
    countdownTitlePlaceholder: 'Viatge, concert, aniversari...',
    countdownTimeOptional: 'Hora (opcional)',
    unitDays: 'd',
    unitHours: 'h',
    unitMinutes: 'm',
    unitSeconds: 's',
    daysLeft: (n) => (n === 1 ? 'Falta 1 dia' : `Falten ${n} dies`),
    countdownToday: 'És avui!',
    countdownPassed: (n) => (n === 1 ? 'Fa 1 dia' : `Fa ${n} dies`),
    countdownEmpty: 'Afegeix una data especial',
    addCountdown: 'Nou compte enrere',
    uploadPhoto: 'Pujar foto',
    selectFolder: 'Seleccionar carpeta',
    pauseSlideshow: 'Pausar passi',
    playSlideshow: 'Reprendre passi',
    photoCaptionPlaceholder: 'Peu de foto opcional...',
    photoEmpty: 'Puja fotos o selecciona una carpeta',
    removePhoto: 'Treure foto',
    enterFullscreen: 'Pantalla completa',
    exitFullscreen: 'Sortir de pantalla completa',
    weatherSettingsTitle: 'Ajustos del temps',
    bookmarksSettingsTitle: 'Gestionar accessos ràpids',
    habitsSettingsTitle: 'Gestionar hàbits',
    countdownSettingsTitle: 'Gestionar comptes enrere',
    photoSettingsTitle: 'Ajustos de la galeria',
    quoteSettingsTitle: 'Ajustos de frase del dia',
    notesSettingsTitle: 'Ajustos de notes',
    temperatureUnitLabel: 'Unitat de temperatura',
    slideshowLabel: 'Passi automàtic de fotos',
    manageItemsLabel: 'Elements desats',
    spotifySettingsTitle: 'Ajustos de Spotify',
    spotifyClientIdLabel: 'Client ID de Spotify',
    spotifyClientIdPlaceholder: 'Enganxa aquí el teu Client ID...',
    spotifyRedirectUriLabel: 'Redirect URI (copia-la a Spotify Dashboard)',
    spotifyConnect: 'Connectar amb Spotify',
    spotifyDisconnect: 'Desconnectar compte',
    spotifyConnected: 'Connectat a Spotify',
    spotifyNotConnected: 'Connecta el teu compte de Spotify',
    spotifyConnectCta: 'Configurar Spotify',
    spotifyNothingPlaying: 'No sona res ara mateix',
    spotifyLastPlayed: 'Última reproduïda',
    spotifyNowPlaying: 'Sonant ara',
    spotifyPaused: 'En pausa',
    spotifyCopied: 'Copiat',
    spotifyCopy: 'Copiar',
    spotifyAuthError: 'No s’ha pogut completar la connexió amb Spotify',
    searchSettingsTitle: 'Configuració de cerca',
    searchPlaceholder: (engine) => `Cerca a ${engine} o al teu tauler...`,
    searchEngineLabel: 'Motor predeterminat',
    searchOpenNewTabLabel: 'Obrir resultats en una pestanya nova',
    searchBoardContentLabel: 'Filtrar marcadors i tasques del tauler',
    searchBoardBookmarks: 'Marcadors',
    searchBoardTodos: 'Tasques',
    searchOpenUrl: 'Obrir enllaç',
    searchOnEngine: (engine) => `Cerca a ${engine}`,
    moodSettingsTitle: 'Historial d’ànim',
    moodPrompt: 'Com et sents avui?',
    moodNotePlaceholder: 'Afegeix una nota breu sobre avui...',
    moodWeekSummary: 'Aquesta setmana',
    moodHistoryLabel: 'Registres recents',
    moodHistoryEmpty: 'Encara no hi ha registres desats.',
    moodClearHistory: 'Esborrar historial',
    moodLoggedDays: (count) =>
      count === 1 ? '1 dia aquesta setmana' : `${count} dies aquesta setmana`,
    moodLevel1: 'Difícil',
    moodLevel2: 'Baix',
    moodLevel3: 'Normal',
    moodLevel4: 'Bé',
    moodLevel5: 'Genial',
    moodSave: 'Desar',
    moodSaved: 'Desat',
    moodEdit: 'Editar',
    petSettingsTitle: 'Cuidar mascota',
    petChooseLabel: 'Tria el teu company',
    petLanaDesc: 'Gata atigrada d’ulls verds',
    petOlafDesc: 'Gosset blanc i esponjós',
    petActionPet: 'Acariciar',
    petActionFeed: 'Menjar',
    petActionPlay: 'Jugar',
    petActionSleep: 'Migdiada',
    petActionWake: 'Despertar',
    petStatHunger: 'Menjar',
    petStatHappiness: 'Felicitat',
    petStatEnergy: 'Energia',
    petLevel: (lvl) => `Nv. ${lvl}`,
    petSleepingStatus: 'Dormint...',
    petTapHint: 'Toca per acariciar',
    customQuotePlaceholder: 'Escriu la teva frase o intenció del dia...',
    useDailyQuote: 'Frase diària',
    writeOwnQuote: 'La meva frase',
    nextQuote: 'Una altra frase',
    sizeLabel: 'Mida',
    widthLabel: 'Amplada',
    heightLabel: 'Alçada',
    resizeHandleHint: 'Arrossega per canviar la mida',
    dragHandleHint: 'Arrossega per moure',
    removeWidget: 'Eliminar giny',
    renamePlaceholder: 'Títol del giny',
    goodMorning: 'Bon dia',
    goodAfternoon: 'Bona tarda',
    goodEvening: 'Bona nit',
    yourNamePlaceholder: 'El teu nom',
    format24h: '24h',
    format12h: '12h',
    seconds: 'Segons',
    clockSettingsTitle: 'Ajustos del rellotge',
    clockFormatLabel: 'Format d’hora',
    clockSecondsLabel: 'Mostrar segons',
    clockGreetingLabel: 'Mostrar salutació',
    clockDateLabel: 'Mostrar data',
    clockStyleLabel: 'Estil visual',
    clockStyleDigital: 'Digital',
    clockStyleClean: 'Net',
    clockStyleMinimal: 'Minimal',
    openMenu: 'Obrir menú',
    languageLabel: 'Idioma',
    close: 'Tancar',
    todoPlaceholder: 'Afegir nova tasca...',
    add: 'Afegir',
    filterAll: 'Totes',
    filterActive: 'Pendents',
    filterDone: 'Fetes',
    clearCompleted: 'Netejar fetes',
    todoEmpty: 'Cap tasca aquí. Gaudeix del dia!',
    tasksCompleted: (done, total) => `${done} de ${total} fetes`,
    today: 'Avui',
    eventsFor: 'Plans per al',
    eventPlaceholder: 'Nou recordatori...',
    noEventsDay: 'Cap pla per a aquest dia',
    addEvent: 'Desar',
    newEventButton: 'Afegir esdeveniment',
    eventCount: (n) => (n === 1 ? '1 esdeveniment' : `${n} esdeveniments`),
    expandView: 'Ampliar vista',
    notesEditorTitle: 'Notes ràpides',
    todoModalTitle: 'Gestionar tasques',
    moodLogTitle: 'Registrar ànim',
    weatherDetailsTitle: 'Detall del temps',
    searchModalTitle: 'Cerca ràpida',
    searchCityPlaceholder: 'Cercar ciutat (ex. Barcelona)...',
    changeCity: 'Canviar ciutat',
    feelsLike: 'Sensació',
    humidity: 'Humitat',
    wind: 'Vent',
    forecast3Days: 'Propers dies',
    weatherLoading: 'Carregant el temps...',
    weatherError: 'No s’ha pogut carregar el temps',
    retry: 'Tornar-ho a provar',
    noCitiesFound: 'No s’han trobat ciutats',
    weatherCodes: {
      0: 'Serè',
      1: 'Majoritàriament serè',
      2: 'Parcialment ennuvolat',
      3: 'Ennuvolat',
      45: 'Boira',
      48: 'Boira gebradora',
      51: 'Plugim feble',
      53: 'Plugim',
      55: 'Plugim intens',
      61: 'Pluja feble',
      63: 'Pluja moderada',
      65: 'Pluja forta',
      71: 'Neu feble',
      73: 'Neu',
      75: 'Neu intensa',
      80: 'Ruixats febles',
      81: 'Ruixats',
      82: 'Ruixats forts',
      95: 'Tempesta',
      96: 'Tempesta amb calamarsa',
      99: 'Tempesta forta',
    },
  },
  en: {
    appTagline: 'Your daily space',
    editBoard: 'Organize',
    doneEditing: 'Done',
    customize: 'Customize',
    addWidget: 'Add widget',
    dragHint: 'Drag widgets to reorder or resize them',
    emptyBoardTitle: 'Your board is empty',
    emptyBoardSubtitle: 'Add widgets from the customize panel to get started.',
    customizeTitle: 'Customize board',
    tabStyle: 'Palette & style',
    tabLayout: 'Layout',
    tabWidgets: 'Widgets & data',
    paletteLabel: 'Color palette',
    customAccentLabel: 'Custom accent color',
    resetAccent: 'Use palette default',
    cardStyleLabel: 'Card style',
    cardSolid: 'Solid',
    cardGlass: 'Glass',
    cardOutlined: 'Outlined',
    radiusLabel: 'Corners',
    radiusSharp: 'Crisp',
    radiusRounded: 'Rounded',
    radiusPill: 'Extra soft',
    bgStyleLabel: 'Background',
    bgPlain: 'Plain',
    bgGradient: 'Soft gradient',
    bgDots: 'Dot grid',
    fontLabel: 'Typography',
    fontModern: 'Modern',
    fontEditorial: 'Editorial',
    layoutPresetsLabel: 'Quick layouts',
    presetBalanced: 'Balanced',
    presetFocus: 'Focus',
    presetCompact: 'Compact',
    columnsLabel: 'Desktop columns',
    densityLabel: 'Spacing',
    densityCompact: 'Compact',
    densityNormal: 'Normal',
    densitySpacious: 'Spacious',
    addWidgetsLabel: 'Add widgets',
    searchWidgetsPlaceholder: 'Search widgets...',
    noWidgetsFound: 'No matching widgets',
    widgetAlreadyAdded: 'Added',
    dataLabel: 'Backup & share',
    exportConfig: 'Export JSON',
    importConfig: 'Import JSON',
    installApp: 'Install app',
    resetBoard: 'Reset board',
    resetConfirm: 'Are you sure you want to reset to the default board?',
    importSuccess: 'Configuration imported',
    importError: 'Invalid configuration file',
    widgetClock: 'Clock',
    widgetClockDesc: 'Live time, date, and personal greeting',
    widgetTodo: 'Tasks',
    widgetTodoDesc: 'Quick to-do list with progress and filters',
    widgetCalendar: 'Calendar',
    widgetCalendarDesc: 'Monthly view with daily reminders',
    widgetWeather: 'Weather',
    widgetWeatherDesc: 'Current weather and 3-day forecast',
    widgetNotes: 'Quick notes',
    widgetNotesDesc: 'Clean scratchpad for ideas and reminders',
    widgetPomodoro: 'Pomodoro',
    widgetPomodoroDesc: 'Focus timer with short & long breaks',
    widgetBookmarks: 'Quick links',
    widgetBookmarksDesc: 'Your favorite websites one click away',
    widgetHabits: 'Habits',
    widgetHabitsDesc: 'Weekly tracker for daily routines',
    widgetCountdown: 'Countdown',
    widgetCountdownDesc: 'Days left until your special dates',
    widgetPhoto: 'Photo frame',
    widgetPhotoDesc: 'Your favorite photos or moodboard',
    widgetQuote: 'Daily quote',
    widgetQuoteDesc: 'Daily inspiration or your own mantra',
    widgetSpotify: 'Spotify',
    widgetSpotifyDesc: 'See what you are listening to in real time',
    widgetSearch: 'Quick Search',
    widgetSearchDesc: 'Search the web and filter your bookmarks and tasks',
    widgetMood: 'Mood Tracker',
    widgetMoodDesc: 'Log how you feel each day and view your week',
    widgetPet: 'Pet (Lana & Olaf)',
    widgetPetDesc: 'Care for and play with Lana the cat or Olaf the dog',
    notesPlaceholder: 'Jot down a quick note, idea, or reminder...',
    clearNotes: 'Clear',
    focusMode: 'Focus',
    shortBreak: 'Break',
    longBreak: 'Long break',
    start: 'Start',
    pause: 'Pause',
    reset: 'Reset',
    pomodoroSettingsTitle: 'Pomodoro settings',
    focusMinutesLabel: 'Focus (min)',
    shortBreakMinutesLabel: 'Break (min)',
    longBreakMinutesLabel: 'Long break (min)',
    soundLabel: 'Chime when finished',
    bookmarkTitlePlaceholder: 'Name (e.g. Spotify)',
    bookmarkUrlPlaceholder: 'URL (e.g. spotify.com)',
    bookmarkIconPlaceholder: 'Image URL (optional)',
    uploadIcon: 'Upload icon',
    bookmarksEmpty: 'Add your favorite websites',
    addBookmark: 'Add link',
    habitPlaceholder: 'New habit (e.g. Read 15 min)...',
    habitsEmpty: 'Create your first daily habit',
    countdownTitlePlaceholder: 'Trip, concert, birthday...',
    countdownTimeOptional: 'Time (optional)',
    unitDays: 'd',
    unitHours: 'h',
    unitMinutes: 'm',
    unitSeconds: 's',
    daysLeft: (n) => (n === 1 ? '1 day left' : `${n} days left`),
    countdownToday: 'Today!',
    countdownPassed: (n) => (n === 1 ? '1 day ago' : `${n} days ago`),
    countdownEmpty: 'Add a special date',
    addCountdown: 'New countdown',
    uploadPhoto: 'Upload photo',
    selectFolder: 'Select folder',
    pauseSlideshow: 'Pause slideshow',
    playSlideshow: 'Resume slideshow',
    photoCaptionPlaceholder: 'Optional caption...',
    photoEmpty: 'Upload photos or pick a folder',
    removePhoto: 'Remove photo',
    enterFullscreen: 'Full screen',
    exitFullscreen: 'Exit full screen',
    weatherSettingsTitle: 'Weather settings',
    bookmarksSettingsTitle: 'Manage quick links',
    habitsSettingsTitle: 'Manage habits',
    countdownSettingsTitle: 'Manage countdowns',
    photoSettingsTitle: 'Gallery settings',
    quoteSettingsTitle: 'Daily quote settings',
    notesSettingsTitle: 'Notes settings',
    temperatureUnitLabel: 'Temperature unit',
    slideshowLabel: 'Auto slideshow',
    manageItemsLabel: 'Saved items',
    spotifySettingsTitle: 'Spotify settings',
    spotifyClientIdLabel: 'Spotify Client ID',
    spotifyClientIdPlaceholder: 'Paste your Client ID here...',
    spotifyRedirectUriLabel: 'Redirect URI (paste in Spotify Dashboard)',
    spotifyConnect: 'Connect with Spotify',
    spotifyDisconnect: 'Disconnect account',
    spotifyConnected: 'Connected to Spotify',
    spotifyNotConnected: 'Connect your Spotify account',
    spotifyConnectCta: 'Set up Spotify',
    spotifyNothingPlaying: 'Nothing playing right now',
    spotifyLastPlayed: 'Last played',
    spotifyNowPlaying: 'Now playing',
    spotifyPaused: 'Paused',
    spotifyCopied: 'Copied',
    spotifyCopy: 'Copy',
    spotifyAuthError: 'Could not complete Spotify connection',
    searchSettingsTitle: 'Search settings',
    searchPlaceholder: (engine) => `Search ${engine} or your board...`,
    searchEngineLabel: 'Default engine',
    searchOpenNewTabLabel: 'Open results in a new tab',
    searchBoardContentLabel: 'Filter board bookmarks and tasks',
    searchBoardBookmarks: 'Bookmarks',
    searchBoardTodos: 'Tasks',
    searchOpenUrl: 'Open URL',
    searchOnEngine: (engine) => `Search on ${engine}`,
    moodSettingsTitle: 'Mood history',
    moodPrompt: 'How are you feeling today?',
    moodNotePlaceholder: 'Add a quick note about today...',
    moodWeekSummary: 'This week',
    moodHistoryLabel: 'Recent entries',
    moodHistoryEmpty: 'No entries logged yet.',
    moodClearHistory: 'Clear history',
    moodLoggedDays: (count) =>
      count === 1 ? '1 day this week' : `${count} days this week`,
    moodLevel1: 'Rough',
    moodLevel2: 'Low',
    moodLevel3: 'Okay',
    moodLevel4: 'Good',
    moodLevel5: 'Great',
    moodSave: 'Save',
    moodSaved: 'Saved',
    moodEdit: 'Edit',
    petSettingsTitle: 'Care for pet',
    petChooseLabel: 'Choose your buddy',
    petLanaDesc: 'Green-eyed tabby cat',
    petOlafDesc: 'Fluffy white little dog',
    petActionPet: 'Pet',
    petActionFeed: 'Feed',
    petActionPlay: 'Play',
    petActionSleep: 'Nap',
    petActionWake: 'Wake up',
    petStatHunger: 'Food',
    petStatHappiness: 'Happiness',
    petStatEnergy: 'Energy',
    petLevel: (lvl) => `Lv. ${lvl}`,
    petSleepingStatus: 'Sleeping...',
    petTapHint: 'Tap to pet',
    customQuotePlaceholder: 'Write your own quote or intention...',
    useDailyQuote: 'Daily quote',
    writeOwnQuote: 'My quote',
    nextQuote: 'Another quote',
    sizeLabel: 'Size',
    widthLabel: 'Width',
    heightLabel: 'Height',
    resizeHandleHint: 'Drag to resize',
    dragHandleHint: 'Drag to move',
    removeWidget: 'Remove widget',
    renamePlaceholder: 'Widget title',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    yourNamePlaceholder: 'Your name',
    format24h: '24h',
    format12h: '12h',
    seconds: 'Seconds',
    clockSettingsTitle: 'Clock settings',
    clockFormatLabel: 'Time format',
    clockSecondsLabel: 'Show seconds',
    clockGreetingLabel: 'Show greeting',
    clockDateLabel: 'Show date',
    clockStyleLabel: 'Visual style',
    clockStyleDigital: 'Digital',
    clockStyleClean: 'Clean',
    clockStyleMinimal: 'Minimal',
    openMenu: 'Open menu',
    languageLabel: 'Language',
    close: 'Close',
    todoPlaceholder: 'Add a new task...',
    add: 'Add',
    filterAll: 'All',
    filterActive: 'Active',
    filterDone: 'Done',
    clearCompleted: 'Clear done',
    todoEmpty: 'No tasks here. Enjoy your day!',
    tasksCompleted: (done, total) => `${done} of ${total} done`,
    today: 'Today',
    eventsFor: 'Plans for',
    eventPlaceholder: 'New reminder...',
    noEventsDay: 'No plans for this day',
    addEvent: 'Save',
    newEventButton: 'Add event',
    eventCount: (n) => (n === 1 ? '1 event' : `${n} events`),
    expandView: 'Expand view',
    notesEditorTitle: 'Quick notes',
    todoModalTitle: 'Manage tasks',
    moodLogTitle: 'Log mood',
    weatherDetailsTitle: 'Weather details',
    searchModalTitle: 'Quick search',
    searchCityPlaceholder: 'Search city (e.g. Barcelona)...',
    changeCity: 'Change city',
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    forecast3Days: 'Next days',
    weatherLoading: 'Loading weather...',
    weatherError: 'Could not load weather',
    retry: 'Retry',
    noCitiesFound: 'No cities found',
    weatherCodes: {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Rime fog',
      51: 'Light drizzle',
      53: 'Drizzle',
      55: 'Dense drizzle',
      61: 'Light rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Light snow',
      73: 'Snow',
      75: 'Heavy snow',
      80: 'Light showers',
      81: 'Showers',
      82: 'Heavy showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm & hail',
      99: 'Severe storm',
    },
  },
}
