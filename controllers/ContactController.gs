const ContactController = {
  googleContacts(query) { return ContactService.googleContacts(query); },
  listImported() { return ContactService.listImported(); },
  save(payload) { return ContactService.save(payload || {}); },
  remove(id) { return ContactService.remove(id); }
};
