const ContactController = {
  googleContacts(query) { return ContactService.googleContacts(query); },
  importSelected(people) { return ContactService.importSelected(people); },
  listImported() { return ContactService.listImported(); }
};
