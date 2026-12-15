const EventRepository = {
  findAll() {
    return SheetRepository.getAllRecords(Config.SHEETS.EVENTS, Config.EVENT_HEADERS)
      .map(r => {
        const copy = Object.assign({}, r);
        delete copy._rowIndex;
        return copy;
      });
  },

  findById(id) {
    return this.findAll().find(ev => String(ev.id) === String(id)) || null;
  },

  create(eventRecord) {
    return SheetRepository.appendRecord(Config.SHEETS.EVENTS, Config.EVENT_HEADERS, eventRecord);
  },

  update(id, patchObj) {
    return SheetRepository.updateRecordById(Config.SHEETS.EVENTS, Config.EVENT_HEADERS, id, patchObj);
  },

  remove(id) {
    return SheetRepository.deleteRecordById(Config.SHEETS.EVENTS, Config.EVENT_HEADERS, id);
  }
};
