const CalendarService = {
  getBootstrapData() {
    const userEmail = Session.getActiveUser().getEmail() || 'Utilisateur';
    return {
      appName: Config.APP_NAME,
      userEmail: userEmail,
      categories: Config.CATEGORIES,
      events: this.listEvents(),
      activities: ActivityRepository.findRecent(8)
    };
  },

  listEvents(filters) {
    const f = filters || {};
    let events = EventRepository.findAll().map(ev => this._normalizeEvent(ev));

    if (f.category && f.category !== 'all') {
      events = events.filter(ev => ev.category === f.category);
    }

    if (f.search && String(f.search).trim() !== '') {
      const q = String(f.search).trim().toLowerCase();
      events = events.filter(ev =>
        String(ev.title).toLowerCase().includes(q) ||
        String(ev.description).toLowerCase().includes(q)
      );
    }

    events.sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
    return events;
  },

  saveEvent(payload) {
    if (!payload || !String(payload.title || '').trim()) {
      throw new Error('Le titre de l’événement est obligatoire.');
    }

    const startStr = this._toIsoDateOrDateTime(payload.startDate);
    if (!startStr) {
      throw new Error('La date de début est invalide.');
    }

    const endStr = this._toIsoDateOrDateTime(payload.endDate) || startStr;
    if (endStr < startStr) {
      throw new Error('La date de fin ne peut pas être antérieure à la date de début.');
    }

    const categoryObj = Config.CATEGORIES.find(c => c.key === payload.category) || Config.CATEGORIES[0];
    const nowIso = new Date().toISOString();
    const isUpdate = Boolean(payload.id);

    const record = {
      id: isUpdate ? String(payload.id) : 'evt_' + Utilities.getUuid().slice(0, 8),
      title: String(payload.title).trim(),
      description: String(payload.description || '').trim(),
      startDate: startStr,
      endDate: endStr,
      category: categoryObj.key,
      color: payload.color || categoryObj.color,
      allDay: Boolean(payload.allDay),
      updatedAt: nowIso
    };

    let saved;
    if (isUpdate && EventRepository.findById(record.id)) {
      const existing = EventRepository.findById(record.id);
      record.createdAt = existing.createdAt || nowIso;
      saved = EventRepository.update(record.id, record);
      ActivityRepository.log('UPDATE', saved.id, 'Modification : ' + saved.title);
    } else {
      record.createdAt = nowIso;
      saved = EventRepository.create(record);
      ActivityRepository.log('CREATE', saved.id, 'Création : ' + saved.title);
    }

    return {
      event: this._normalizeEvent(saved),
      activities: ActivityRepository.findRecent(8)
    };
  },

  deleteEvent(eventId) {
    if (!eventId) {
      throw new Error('Identifiant d’événement manquant.');
    }
    const existing = EventRepository.findById(eventId);
    const deleted = EventRepository.remove(eventId);
    if (deleted) {
      ActivityRepository.log('DELETE', eventId, 'Suppression : ' + (existing ? existing.title : eventId));
    }
    return {
      deleted: deleted,
      eventId: eventId,
      activities: ActivityRepository.findRecent(8)
    };
  },

  _normalizeEvent(ev) {
    return {
      id: String(ev.id || ''),
      title: String(ev.title || ''),
      description: String(ev.description || ''),
      startDate: this._toIsoDateOrDateTime(ev.startDate),
      endDate: this._toIsoDateOrDateTime(ev.endDate),
      category: String(ev.category || 'work'),
      color: String(ev.color || '#1abb9c'),
      allDay: ev.allDay === true || String(ev.allDay).toLowerCase() === 'true',
      createdAt: String(ev.createdAt || ''),
      updatedAt: String(ev.updatedAt || '')
    };
  },

  _toIsoDateOrDateTime(val) {
    if (!val) return '';
    if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val.getTime())) {
      return Utilities.formatDate(val, Session.getScriptTimeZone() || 'Europe/Paris', 'yyyy-MM-dd');
    }
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str) || /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str)) {
      return str.slice(0, 16);
    }
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      return Utilities.formatDate(parsed, Session.getScriptTimeZone() || 'Europe/Paris', 'yyyy-MM-dd');
    }
    return '';
  }
};
