const ProjectService = {
  list() {
    const email = AuthService.currentEmail();
    const memberIds = ProjectMemberRepository.all()
      .filter(m => String(m.memberEmail).toLowerCase() === email)
      .map(m => String(m.projectId));
    return ProjectRepository.all()
      .filter(p => String(p.ownerEmail).toLowerCase() === email || memberIds.indexOf(String(p.id)) >= 0)
      .map(p => {
        const members = ProjectMemberRepository.forProject(p.id);
        return {
          id: String(p.id), name: String(p.name), description: String(p.description || ''),
          status: String(p.status || 'active'), startDate: String(p.startDate || ''),
          endDate: String(p.endDate || ''), ownerEmail: String(p.ownerEmail),
          isOwner: String(p.ownerEmail).toLowerCase() === email, memberCount: members.length
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  save(payload) {
    const email = AuthService.currentEmail();
    const name = String(payload && payload.name || '').trim();
    if (!name) throw new Error('Le nom du projet est obligatoire.');
    const now = new Date().toISOString();
    const id = payload && payload.id ? String(payload.id) : 'prj_' + Utilities.getUuid();
    const record = {
      id: id, ownerEmail: email, name: name,
      description: String(payload.description || '').trim(),
      status: ['active', 'paused', 'completed'].indexOf(payload.status) >= 0 ? payload.status : 'active',
      startDate: String(payload.startDate || ''),
      endDate: String(payload.endDate || ''),
      createdAt: now, updatedAt: now
    };
    if (payload && payload.id) {
      const existing = ProjectRepository.findById(id);
      if (!existing || String(existing.ownerEmail).toLowerCase() !== email) throw new Error('Modification non autorisée.');
      record.createdAt = existing.createdAt;
      ProjectRepository.update(id, record);
    } else {
      ProjectRepository.insert(record);
    }
    ActivityRepository.log(email, id, payload && payload.id ? 'PROJECT_UPDATE' : 'PROJECT_CREATE', name);
    return this.list();
  },

  remove(projectId) {
    const access = AuthService.requireProjectOwner(projectId);
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      // Suppression en cascade des membres et événements du projet.
      ProjectMemberRepository.forProject(projectId).forEach(m => ProjectMemberRepository.remove(m.id));
      EventRepository.all().filter(e => String(e.projectId) === String(projectId)).forEach(e => EventRepository.remove(e.id));
      ProjectRepository.remove(projectId);
      ActivityRepository.log(access.email, projectId, 'PROJECT_DELETE', access.project.name);
      return this.list();
    } finally { lock.releaseLock(); }
  },

  listMembers(projectId) {
    AuthService.requireProjectAccess(projectId);
    return ProjectMemberRepository.forProject(projectId);
  },

  addMember(projectId, email, role) {
    const access = AuthService.requireProjectOwner(projectId);
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Adresse e-mail invalide.');
    if (cleanEmail === access.email) throw new Error('Le propriétaire est déjà membre du projet.');
    if (ProjectMemberRepository.isMember(projectId, cleanEmail)) throw new Error('Cet utilisateur est déjà membre.');
    ProjectMemberRepository.add({
      id: 'mem_' + Utilities.getUuid(), projectId: String(projectId),
      ownerEmail: access.email, memberEmail: cleanEmail,
      role: role === 'editor' ? 'editor' : 'viewer', createdAt: new Date().toISOString()
    });
    ActivityRepository.log(access.email, projectId, 'MEMBER_ADD', cleanEmail);
    return this.listMembers(projectId);
  },

  removeMember(projectId, memberId) {
    const access = AuthService.requireProjectOwner(projectId);
    const member = ProjectMemberRepository.findById(memberId);
    if (!member || String(member.projectId) !== String(projectId)) throw new Error('Membre introuvable.');
    ProjectMemberRepository.remove(memberId);
    ActivityRepository.log(access.email, projectId, 'MEMBER_REMOVE', member.memberEmail);
    return this.listMembers(projectId);
  }
};
