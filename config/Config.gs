const Config = Object.freeze({
  APP_NAME: 'Gentelella v4 Calendar Hub',
  SPREADSHEET_ID: '', // Laisser vide pour utiliser le classeur lié (getActiveSpreadsheet) ou renseigner l'ID
  SHEETS: Object.freeze({
    EVENTS: 'Events',
    ACTIVITIES: 'Activities'
  }),
  EVENT_HEADERS: Object.freeze([
    'id',
    'title',
    'description',
    'startDate',
    'endDate',
    'category',
    'color',
    'allDay',
    'createdAt',
    'updatedAt'
  ]),
  ACTIVITY_HEADERS: Object.freeze([
    'id',
    'action',
    'eventId',
    'summary',
    'createdAt'
  ]),
  CATEGORIES: Object.freeze([
    { key: 'work', label: 'Projet / Réunion', color: '#1abb9c' },
    { key: 'deadline', label: 'Échéance / Livrable', color: '#e74c3c' },
    { key: 'review', label: 'Revue / Démo', color: '#3498db' },
    { key: 'personal', label: 'Personnel / Focus', color: '#9b59b6' }
  ])
});
