const SheetRepository = {
  getSpreadsheet() {
    if (Config.SPREADSHEET_ID) {
      return SpreadsheetApp.openById(Config.SPREADSHEET_ID);
    }
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (!active) {
      throw new Error('Aucun classeur Google Sheets lié. Renseignez Config.SPREADSHEET_ID.');
    }
    return active;
  },

  ensureSheet(sheetName, headers) {
    const ss = this.getSpreadsheet();
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.setFrozenRows(1);
    }
    return sheet;
  },

  getAllRecords(sheetName, headers) {
    const sheet = this.ensureSheet(sheetName, headers);
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) return [];

    const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
    return values
      .filter(row => row.some(cell => cell !== '' && cell !== null))
      .map((row, idx) => {
        const record = { _rowIndex: idx + 2 };
        headers.forEach((header, colIdx) => {
          record[header] = row[colIdx];
        });
        return record;
      });
  },

  appendRecord(sheetName, headers, recordObj) {
    const sheet = this.ensureSheet(sheetName, headers);
    const row = headers.map(h => (recordObj[h] !== undefined && recordObj[h] !== null ? recordObj[h] : ''));
    sheet.appendRow(row);
    return recordObj;
  },

  updateRecordById(sheetName, headers, id, patchObj) {
    const sheet = this.ensureSheet(sheetName, headers);
    const records = this.getAllRecords(sheetName, headers);
    const target = records.find(r => String(r.id) === String(id));
    if (!target) {
      throw new Error('Enregistrement introuvable pour id=' + id);
    }

    const updated = Object.assign({}, target, patchObj);
    const row = headers.map(h => (updated[h] !== undefined && updated[h] !== null ? updated[h] : ''));
    sheet.getRange(target._rowIndex, 1, 1, headers.length).setValues([row]);
    delete updated._rowIndex;
    return updated;
  },

  deleteRecordById(sheetName, headers, id) {
    const sheet = this.ensureSheet(sheetName, headers);
    const records = this.getAllRecords(sheetName, headers);
    const target = records.find(r => String(r.id) === String(id));
    if (!target) {
      return false;
    }
    sheet.deleteRow(target._rowIndex);
    return true;
  }
};
