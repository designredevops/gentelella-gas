const ProjectController = {
  list() { return ProjectService.list(); },
  save(payload) { return ProjectService.save(payload || {}); },
  remove(id) { return ProjectService.remove(id); },
  listMembers(id) { return ProjectService.listMembers(id); },
  addMember(id, email, role) { return ProjectService.addMember(id, email, role); },
  removeMember(id, memberId) { return ProjectService.removeMember(id, memberId); }
};
