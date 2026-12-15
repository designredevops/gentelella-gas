const AuthService = {
  currentEmail() {
    const email = Session.getActiveUser().getEmail();
    if (!email) {
      throw new Error("Impossible d'identifier l'utilisateur. Vérifiez le déploiement : exécution en tant qu'utilisateur accédant à l'application.");
    }
    return String(email).toLowerCase();
  },

  requireProjectAccess(projectId) {
    const email = this.currentEmail();
    const project = ProjectRepository.findById(projectId);
    if (!project) throw new Error('Projet introuvable.');
    const isOwner = project.ownerEmail === email;
    const isMember = ProjectMemberRepository.isMember(projectId, email);
    if (!isOwner && !isMember) throw new Error('Accès refusé à ce projet.');
    return { email: email, project: project, isOwner: isOwner };
  },

  requireProjectEdit(projectId) {
    const access = this.requireProjectAccess(projectId);
    if (access.isOwner) return access;
    const member = ProjectMemberRepository.all().find(m =>
      String(m.projectId) === String(projectId) &&
      String(m.memberEmail).toLowerCase() === access.email
    );
    if (!member || member.role !== 'editor') throw new Error('Droits insuffisants : ce projet est accessible en lecture seule.');
    return access;
  },

  requireProjectOwner(projectId) {
    const access = this.requireProjectAccess(projectId);
    if (!access.isOwner) throw new Error('Seul le propriétaire du projet peut effectuer cette opération.');
    return access;
  }
};
