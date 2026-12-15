const ProjectRepository = {
  all() { return SheetRepository.all(Config.SHEETS.PROJECTS, Config.HEADERS.PROJECTS); },
  findById(id) {
    const p = this.all().find(x => String(x.id) === String(id));
    if (!p) return null;
    delete p._row;
    return p;
  },
  insert(p) { return SheetRepository.insert(Config.SHEETS.PROJECTS, Config.HEADERS.PROJECTS, p); },
  update(id, p) { return SheetRepository.update(Config.SHEETS.PROJECTS, Config.HEADERS.PROJECTS, id, p); },
  remove(id) { return SheetRepository.remove(Config.SHEETS.PROJECTS, Config.HEADERS.PROJECTS, id); }
};
