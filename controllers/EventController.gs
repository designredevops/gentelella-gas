const EventController = {
  list(filters) { return EventService.list(filters || {}); },
  save(payload) { return EventService.save(payload || {}); },
  remove(id) { return EventService.remove(id); }
};
