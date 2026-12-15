const ContactService = {
  computeAbbreviation(displayName) {
    const parts = String(displayName || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'USR';
    if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
    return (parts[0][0] + parts.slice(1).join('').slice(0, 2)).toUpperCase();
  },

  googleContacts(query) {
    AuthService.currentEmail();
    if (typeof People === 'undefined' || !People.People || !People.People.Connections) {
      throw new Error('People API non configurée. Ajoutez le service avancé People API dans Apps Script.');
    }
    const q = String(query || '').trim().toLowerCase();
    const result = [];
    let token;
    do {
      const options = { personFields: 'names,emailAddresses,phoneNumbers,organizations', pageSize: 1000 };
      if (token) options.pageToken = token;
      const response = People.People.Connections.list('people/me', options);
      (response.connections || []).forEach(person => {
        const name = (person.names || [])[0] || {};
        const emails = person.emailAddresses || [];
        const phones = person.phoneNumbers || [];
        const orgs = person.organizations || [];
        const displayName = name.displayName || [name.givenName, name.familyName].filter(Boolean).join(' ') || (emails[0] && emails[0].value) || 'Contact sans nom';
        const contact = {
          resourceName: person.resourceName || '',
          displayName: displayName,
          givenName: name.givenName || '',
          familyName: name.familyName || '',
          email: (emails[0] && emails[0].value) || '',
          phone: (phones[0] && phones[0].value) || '',
          organization: (orgs[0] && orgs[0].name) || ''
        };
        const haystack = (contact.displayName + ' ' + contact.email + ' ' + contact.phone + ' ' + contact.organization).toLowerCase();
        if (!q || haystack.indexOf(q) >= 0) result.push(contact);
      });
      token = response.nextPageToken;
    } while (token && result.length < 5000);
    return result;
  },

  listImported() {
    const owner = AuthService.currentEmail();
    return ContactRepository.allForOwner(owner).map(c => ({
      id: String(c.id),
      resourceName: String(c.resourceName || ''),
      displayName: String(c.displayName || ''),
      abbreviation: String(c.abbreviation || this.computeAbbreviation(c.displayName)),
      givenName: String(c.givenName || ''),
      familyName: String(c.familyName || ''),
      email: String(c.email || ''),
      phone: String(c.phone || ''),
      organization: String(c.organization || ''),
      role: String(c.role || 'Contributeur'),
      status: String(c.status || 'active'),
      importedAt: String(c.importedAt || '')
    }));
  },

  save(payload) {
    const owner = AuthService.currentEmail();
    const displayName = String(payload && payload.displayName || '').trim();
    const abbreviation = String(payload && payload.abbreviation || '').trim().toUpperCase();
    const email = String(payload && payload.email || '').trim().toLowerCase();
    const role = String(payload && payload.role || 'Contributeur').trim() || 'Contributeur';
    const status = ['active', 'pending', 'inactive'].indexOf(payload && payload.status) >= 0 ? payload.status : 'active';
    const resourceName = String(payload && payload.resourceName || '').trim();

    if (!displayName) throw new Error('Le nom complet est obligatoire.');
    if (!abbreviation) throw new Error('L’abréviation est obligatoire.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Adresse e-mail invalide.');

    const now = new Date().toISOString().slice(0, 10);
    if (payload && payload.id) {
      const existing = ContactRepository.findById(payload.id);
      if (!existing || String(existing.ownerEmail).toLowerCase() !== owner) {
        throw new Error('Contact introuvable ou accès refusé.');
      }
      ContactRepository.update(payload.id, {
        displayName: displayName,
        abbreviation: abbreviation,
        email: email,
        role: role,
        status: status,
        resourceName: resourceName || existing.resourceName || ''
      });
    } else {
      if (ContactRepository.exists(owner, resourceName, email)) {
        throw new Error('Un utilisateur avec cette adresse e-mail existe déjà dans vos contacts.');
      }
      const parts = displayName.split(/\s+/);
      ContactRepository.insert({
        id: 'ctc_' + Utilities.getUuid(),
        ownerEmail: owner,
        resourceName: resourceName,
        displayName: displayName,
        abbreviation: abbreviation,
        givenName: parts[0] || '',
        familyName: parts.slice(1).join(' '),
        email: email,
        phone: String(payload && payload.phone || ''),
        organization: String(payload && payload.organization || ''),
        role: role,
        status: status,
        importedAt: now
      });
    }
    ActivityRepository.log(owner, '', payload && payload.id ? 'CONTACT_UPDATE' : 'CONTACT_CREATE', displayName);
    return this.listImported();
  },

  remove(id) {
    const owner = AuthService.currentEmail();
    const existing = ContactRepository.findById(id);
    if (!existing || String(existing.ownerEmail).toLowerCase() !== owner) {
      throw new Error('Contact introuvable ou accès refusé.');
    }
    ContactRepository.remove(id);
    ActivityRepository.log(owner, '', 'CONTACT_DELETE', existing.displayName || existing.email);
    return this.listImported();
  }
};
