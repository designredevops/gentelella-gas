const ActivityRepository = {
  log(action, eventId, summary) {
    const entry = {
      id: 'act_' + Utilities.getUuid().slice(0, 8),
      action: action,
      eventId: eventId || '',
      summary: summary || '',
      createdAt: new Date().toISOString()
    };
    return SheetRepository.appendRecord(Config.SHEETS.ACTIVITIES, Config.ACTIVITY_HEADERS, entry);
  },

  findRecent(limit) {
    const max = limit || 10;
    return SheetRepository.getAllRecords(Config.SHEETS.ACTIVITIES, Config.ACTIVITY_HEADERS)
      .map(r => {
        const copy = Object.assign({}, r);
        delete copy._rowIndex;
        return copy;
      })
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, max);
  }
};
