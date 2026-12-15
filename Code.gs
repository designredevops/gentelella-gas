function doGet(e) {
  return Router.handleGet(e);
}

function include(path) {
  return HtmlService.createHtmlOutputFromFile(path).getContent();
}

function apiBootstrap() { return DashboardController.bootstrap(); }

function apiListProjects() { return ProjectController.list(); }
function apiSaveProject(payload) { return ProjectController.save(payload); }
function apiDeleteProject(projectId) { return ProjectController.remove(projectId); }
function apiListMembers(projectId) { return ProjectController.listMembers(projectId); }
function apiAddMember(projectId, email, role) { return ProjectController.addMember(projectId, email, role); }
function apiRemoveMember(projectId, memberId) { return ProjectController.removeMember(projectId, memberId); }

function apiListEvents(filters) { return EventController.list(filters || {}); }
function apiSaveEvent(payload) { return EventController.save(payload); }
function apiDeleteEvent(eventId) { return EventController.remove(eventId); }

function apiListGoogleContacts(query) { return ContactController.googleContacts(query || ''); }
function apiListImportedContacts() { return ContactController.listImported(); }
function apiSaveContact(payload) { return ContactController.save(payload); }
function apiDeleteContact(id) { return ContactController.remove(id); }
