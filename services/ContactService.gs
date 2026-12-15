const ContactService = {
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
        const contact = {
          resourceName: person.resourceName || '',
          displayName: name.displayName || [name.givenName, name.familyName].filter(Boolean).join(' ') || emails[0] && emails[0].value || 'Contact sans nom',
          givenName: name.givenName || '', familyName: name.familyName || '',
          email: emails[0] && emails[0].value || '',
          phone: phones[0] && phones[0].value || '',
          organization: orgs[0] && orgs[0].name || ''
        };
        const haystack = (contact.displayName + ' ' + contact.email + ' ' + contact.phone + ' ' + contact.organization).toLowerCase();
        if (!q || haystack.indexOf(q) >= 0) result.push(contact);
      });
      token = response.nextPageToken;
    } while (token && result.length < 5000);
    const owner = AuthService.currentEmail();
    const imported = ContactRepository.allForOwner(owner);
    const importedKeys = {};
    imported.forEach(c => { importedKeys[c.resourceName] = true; if (c.email) importedKeys[String(c.email).toLowerCase()] = true; });
    return result.map(c => Object.assign(c, {
      alreadyImported: Boolean(importedKeys[c.resourceName] || (c.email && importedKeys[c.email.toLowerCase()]))
    }));
  },

  importSelected(people) {
    const owner = AuthService.currentEmail();
    if (!Array.isArray(people) || !people.length) throw new Error('Sélectionnez au moins un contact.');
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      let count = 0;
      people.forEach(p => {
        // Ne jamais faire confiance aux champs envoyés par le navigateur :
        // relire chaque fiche depuis le carnet Google de l'utilisateur courant.
        const resourceName = String(p && p.resourceName || '');
        if (!/^people\//.test(resourceName)) return;
        const person = People.People.get(resourceName, {
          personFields: 'names,emailAddresses,phoneNumbers,organizations'
        });
        const name = (person.names || [])[0] || {};
        const emails = person.emailAddresses || [];
        const phones = person.phoneNumbers || [];
        const orgs = person.organizations || [];
        const email = String(emails[0] && emails[0].value || '').trim();
        if (ContactRepository.exists(owner, resourceName, email)) return;
        ContactRepository.insert({
          id: 'ctc_' + Utilities.getUuid(), ownerEmail: owner,
          resourceName: resourceName,
          displayName: String(name.displayName || [name.givenName, name.familyName].filter(Boolean).join(' ') || email || 'Contact sans nom'),
          givenName: String(name.givenName || ''), familyName: String(name.familyName || ''),
          email: email, phone: String(phones[0] && phones[0].value || ''),
          organization: String(orgs[0] && orgs[0].name || ''), importedAt: new Date().toISOString()
        });
        count++;
      });
      return { imported: count, contacts: ContactRepository.allForOwner(owner) };
    } finally { lock.releaseLock(); }
  },

  listImported() {
    return ContactRepository.allForOwner(AuthService.currentEmail());
  }
};
