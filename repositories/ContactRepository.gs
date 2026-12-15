const ContactRepository = {
  allForOwner(email) {
    return SheetRepository.all(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS)
      .filter(c => String(c.ownerEmail).toLowerCase() === String(email).toLowerCase())
      .map(c => { delete c._row; return c; });
  },
  exists(ownerEmail, resourceName, email) {
    return this.allForOwner(ownerEmail).some(c =>
      (resourceName && c.resourceName === resourceName) ||
      (email && String(c.email).toLowerCase() === String(email).toLowerCase())
    );
  },
  insert(c) { return SheetRepository.insert(Config.SHEETS.CONTACTS, Config.HEADERS.CONTACTS, c); }
};
