const ProjectMemberRepository = {
  all() { return SheetRepository.all(Config.SHEETS.MEMBERS, Config.HEADERS.MEMBERS); },
  forProject(projectId) {
    return this.all().filter(m => String(m.projectId) === String(projectId)).map(m => {
      delete m._row; return m;
    });
  },
  isMember(projectId, email) {
    return this.all().some(m => String(m.projectId) === String(projectId) && String(m.memberEmail).toLowerCase() === String(email).toLowerCase());
  },
  findById(id) {
    const m = this.all().find(x => String(x.id) === String(id));
    if (m) delete m._row;
    return m || null;
  },
  add(m) { return SheetRepository.insert(Config.SHEETS.MEMBERS, Config.HEADERS.MEMBERS, m); },
  remove(id) { return SheetRepository.remove(Config.SHEETS.MEMBERS, Config.HEADERS.MEMBERS, id); }
};
