const SheetRepository = {
  spreadsheet() {
    if (Config.SPREADSHEET_ID) return SpreadsheetApp.openById(Config.SPREADSHEET_ID);
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (!active) throw new Error('Renseignez Config.SPREADSHEET_ID dans config/Config.gs.');
    return active;
  },

  sheet(name, headers) {
    const ss = this.spreadsheet();
    let sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }
    return sh;
  },

  all(name, headers) {
    const sh = this.sheet(name, headers);
    const n = sh.getLastRow();
    if (n < 2) return [];
    return sh.getRange(2, 1, n - 1, headers.length).getValues()
      .filter(row => row.some(v => v !== '' && v !== null))
      .map((row, i) => {
        const obj = { _row: i + 2 };
        headers.forEach((h, j) => obj[h] = row[j]);
        return obj;
      });
  },

  insert(name, headers, record) {
    const sh = this.sheet(name, headers);
    sh.appendRow(headers.map(h => record[h] === undefined || record[h] === null ? '' : record[h]));
    return record;
  },

  update(name, headers, id, patch) {
    const sh = this.sheet(name, headers);
    const found = this.all(name, headers).find(r => String(r.id) === String(id));
    if (!found) throw new Error('Enregistrement introuvable.');
    const merged = Object.assign({}, found, patch);
    sh.getRange(found._row, 1, 1, headers.length).setValues([headers.map(h => merged[h] == null ? '' : merged[h])]);
    delete merged._row;
    return merged;
  },

  remove(name, headers, id) {
    const sh = this.sheet(name, headers);
    const found = this.all(name, headers).find(r => String(r.id) === String(id));
    if (!found) return false;
    sh.deleteRow(found._row);
    return true;
  }
};
