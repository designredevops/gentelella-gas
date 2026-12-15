function doGet(e) {
  return Router.handleGet(e);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * API exposée au frontend via google.script.run
 */
function apiGetBootstrapData() {
  return CalendarService.getBootstrapData();
}

function apiListEvents(filters) {
  return CalendarService.listEvents(filters || {});
}

function apiSaveEvent(payload) {
  return CalendarService.saveEvent(payload);
}

function apiDeleteEvent(eventId) {
  return CalendarService.deleteEvent(eventId);
}
