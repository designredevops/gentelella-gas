const ActivityRepository = {
  log(ownerEmail, projectId, action, summary) {
    return SheetRepository.insert(Config.SHEETS.ACTIVITIES, Config.HEADERS.ACTIVITIES, {
      id: 'act_' + Utilities.getUuid(),
      ownerEmail: ownerEmail,
      projectId: projectId || '',
      action: action,
      summary: summary,
      createdAt: new Date().toISOString()
    });
  },
  recent(email, limit) {
    return SheetRepository.all(Config.SHEETS.ACTIVITIES, Config.HEADERS.ACTIVITIES)
      .filter(a => String(a.ownerEmail).toLowerCase() === String(email).toLowerCase())
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, limit || 8)
      .map(a => { delete a._row; return a; });
  }
};
