const EventService = {
  list(filters) {
    const email = AuthService.currentEmail();
    const allowed = ProjectService.list().map(p => String(p.id));
    const f = filters || {};
    return EventRepository.all()
      .filter(e => allowed.indexOf(String(e.projectId)) >= 0)
      .filter(e => !f.projectId || String(e.projectId) === String(f.projectId))
      .filter(e => !f.from || String(e.endDate || e.startDate) >= String(f.from))
      .filter(e => !f.to || String(e.startDate) <= String(f.to))
      .map(e => ({
        id: String(e.id), projectId: String(e.projectId), title: String(e.title),
        description: String(e.description || ''), startDate: this.dateValue(e.startDate),
        endDate: this.dateValue(e.endDate), category: String(e.category || 'work'),
        color: String(e.color || '#0d6efd'), allDay: e.allDay === true || String(e.allDay) === 'true'
      }))
      .filter(e => !f.search || (e.title + ' ' + e.description).toLowerCase().indexOf(String(f.search).toLowerCase()) >= 0)
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  },

  dateValue(value) {
    if (value instanceof Date && !isNaN(value.getTime())) return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    return String(value || '').slice(0, 10);
  },

  save(payload) {
    const email = AuthService.currentEmail();
    const projectId = String(payload && payload.projectId || '');
    AuthService.requireProjectEdit(projectId);
    const title = String(payload && payload.title || '').trim();
    if (!title) throw new Error('Le titre de l’événement est obligatoire.');
    const startDate = String(payload.startDate || '');
    const endDate = String(payload.endDate || startDate);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) throw new Error('Dates invalides.');
    if (endDate < startDate) throw new Error('La date de fin précède la date de début.');
    const cat = Config.EVENT_CATEGORIES.find(c => c.key === payload.category) || Config.EVENT_CATEGORIES[0];
    const now = new Date().toISOString();
    const id = payload.id ? String(payload.id) : 'evt_' + Utilities.getUuid();
    const record = {
      id: id, projectId: projectId, ownerEmail: email, title: title,
      description: String(payload.description || '').trim(), startDate: startDate,
      endDate: endDate, category: cat.key, color: cat.color,
      allDay: payload.allDay === true, createdAt: now, updatedAt: now
    };
    if (payload.id) {
      const existing = EventRepository.findById(id);
      if (!existing) throw new Error('Événement introuvable.');
      AuthService.requireProjectEdit(existing.projectId);
      if (String(existing.projectId) !== String(projectId)) throw new Error('Un événement ne peut pas être déplacé vers un autre projet lors de sa modification.');
      record.createdAt = existing.createdAt;
      EventRepository.update(id, record);
    } else EventRepository.insert(record);
    ActivityRepository.log(email, projectId, payload.id ? 'EVENT_UPDATE' : 'EVENT_CREATE', title);
    return this.list({ projectId: projectId });
  },

  remove(eventId) {
    const event = EventRepository.findById(eventId);
    if (!event) return this.list({});
    AuthService.requireProjectEdit(event.projectId);
    EventRepository.remove(eventId);
    ActivityRepository.log(AuthService.currentEmail(), event.projectId, 'EVENT_DELETE', event.title);
    return this.list({});
  }
};
