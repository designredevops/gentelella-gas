const DashboardService = {
  bootstrap() {
    const email = AuthService.currentEmail();
    const projects = ProjectService.list();
    const events = EventService.list({ from: new Date().toISOString().slice(0, 10) });
    return {
      appName: Config.APP_NAME,
      userEmail: email,
      projects: projects,
      events: events.slice(0, 8),
      activities: ActivityRepository.recent(email, 8),
      stats: {
        projects: projects.length,
        activeProjects: projects.filter(p => p.status === 'active').length,
        upcomingEvents: events.length,
        importedContacts: ContactRepository.allForOwner(email).length
      }
    };
  }
};
