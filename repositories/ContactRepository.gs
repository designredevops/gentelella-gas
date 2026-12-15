const ContactRepository = {
  allForOwner(email) {
    return SheetRepository.all(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS)
      .filter(c => String(c.ownerEmail).toLowerCase() === String(email).toLowerCase())
      .map(c => { delete c._row; return c; });
  },
  findById(id) {
    const c = SheetRepository.all(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS)
      .find(x => String(x.id) === String(id));
    if (!c) return null;
    delete c._row;
    return c;
  },
  exists(ownerEmail, resourceName, email) {
    return this.allForOwner(ownerEmail).some(c =>
      (resourceName && c.resourceName === resourceName) ||
      (email && String(c.email).toLowerCase() === String(email).toLowerCase())
    );
  },
  insert(c) { return SheetRepository.insert(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS, c); },
  update(id, c) { return SheetRepository.update(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS, id, c); },
  remove(id) { return SheetRepository.remove(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS, id); }
};
