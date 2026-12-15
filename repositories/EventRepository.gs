const EventRepository = {
  all() { return SheetRepository.all(Config.SHEETS.EVENTS, Config.HEADERS.EVENTS); },
  findById(id) {
    const e = this.all().find(x => String(x.id) === String(id));
    if (e) delete e._row;
    return e || null;
  },
  insert(e) { return SheetRepository.insert(Config.SHEETS.EVENTS, Config.HEADERS.EVENTS, e); },
  update(id, e) { return SheetRepository.update(Config.SHEETS.EVENTS, Config.HEADERS.EVENTS, id, e); },
  remove(id) { return SheetRepository.remove(Config.SHEETS.EVENTS, Config.HEADERS.EVENTS, id); }
};
