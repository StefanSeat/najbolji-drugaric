// Secret Santa glasovi u Google tabeli. Jedan red po glasaču, važi poslednji glas.
// Postavljanje: Google tabela > Extensions > Apps Script > nalepi ovo > Deploy > New deployment >
// Web app, Execute as: Me, Who has access: Anyone > Deploy > kopiraj Web app URL.
var NAMES = ["Nemanja", "Vanja", "Marko", "Miloš", "Đina", "Stefan", "Tara"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (NAMES.indexOf(d.voter) < 0) return out({ ok: false });
    var g = d.guesses || {};
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) {
      sh.appendRow(["Vreme", "Glasao"].concat(NAMES.map(function (n) { return n + " kupuje za"; })));
    }
    var row = [new Date(), d.voter].concat(NAMES.map(function (n) {
      if (n === d.voter) return "(on/ona)";
      var r = String(g[n] || "");
      return NAMES.indexOf(r) >= 0 ? r : "";
    }));
    var last = sh.getLastRow();
    if (last > 1) {
      var voters = sh.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < voters.length; i++) {
        if (voters[i][0] === d.voter) {
          sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
          return out({ ok: true });
        }
      }
    }
    sh.appendRow(row);
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
