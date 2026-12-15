const Config = Object.freeze({
  APP_NAME: 'ProjectHub',
  // Renseigner l'ID du classeur. Vide = classeur lié au script.
  SPREADSHEET_ID: '',
  SHEETS: Object.freeze({
    PROJECTS: 'Projects',
    MEMBERS: 'ProjectMembers',
    EVENTS: 'Events',
    CONTACTS: 'Contacts',
    ACTIVITIES: 'Activities'
  }),
  HEADERS: Object.freeze({
    PROJECTS: ['id', 'ownerEmail', 'name', 'description', 'status', 'startDate', 'endDate', 'createdAt', 'updatedAt'],
    MEMBERS: ['id', 'projectId', 'ownerEmail', 'memberEmail', 'role', 'createdAt'],
    EVENTS: ['id', 'projectId', 'ownerEmail', 'title', 'description', 'startDate', 'endDate', 'category', 'color', 'allDay', 'createdAt', 'updatedAt'],
    CONTACTS: ['id', 'ownerEmail', 'resourceName', 'displayName', 'abbreviation', 'givenName', 'familyName', 'email', 'phone', 'organization', 'role', 'status', 'importedAt'],
    ACTIVITIES: ['id', 'ownerEmail', 'projectId', 'action', 'summary', 'createdAt']
  }),
  EVENT_CATEGORIES: [
    { key: 'work', label: 'Projet / Réunion', color: '#0d6efd' },
    { key: 'deadline', label: 'Échéance / Livrable', color: '#dc3545' },
    { key: 'review', label: 'Revue / Démo', color: '#20c997' },
    { key: 'personal', label: 'Personnel / Focus', color: '#6f42c1' }
  ]
});
