/**
 * @OnlyCurrentDoc
 *
 * OPTIONAL: EMAIL REMINDERS for the No-Fold Laundry Loop
 *
 * Add this only when everything else works. Google will ask for more
 * permissions, because this file sends email and runs every hour.
 *
 *   1. In Apps Script click + next to Files > Script. Name it Reminders. Paste this in. Save.
 *   2. Pick turnOnReminders at the top, click Run, tick every box and approve.
 *   3. Deploy > Manage deployments > pencil > Version: New version > Deploy.
 *
 * To undo: run turnOffReminders, delete this file, then do step 3 again.
 */

function turnOnReminders() {
  turnOffReminders();
  ScriptApp.newTrigger('hourlyJob').timeBased().everyHours(1).create();
  book_().toast(mailLeft_() + ' reminder emails can go out today.', 'Reminders are on', 8);
}

function turnOffReminders() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'hourlyJob') ScriptApp.deleteTrigger(t);
  });
}

function checkReminders_() {
  if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'hourlyJob'; })) return 'Run turnOnReminders in Apps Script.';
  return mailLeft_() > 0 ? true : 'No emails left today. It resets tomorrow.';
}

function mailLeft_() { return MailApp.getRemainingDailyQuota() - (Number(setting_(7)) || 0); }

function apiRemind_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  if (!remindersReady_()) return { ok: false, error: 'Email reminders are not switched on yet. Use the calendar button instead.' };
  var email = String(q.email || '').trim().toLowerCase();
  if (email.length > 120 || !/^[a-z0-9][^\s@,;<>"']*@[^\s@,;<>"']+\.[a-z]{2,}$/.test(email)) return { ok: false, error: 'Check the email address and try again.' };
  var hour = Number(q.hour);
  if ([6, 7, 8, 18, 19, 20].indexOf(hour) < 0) return { ok: false, error: 'Pick a reminder time.' };
  if (!allow_('mail_' + f.code, 3, 21600) || !allow_('mail_' + hash_(email), 3, 21600) || !allow_('mail_all', 25, 21600) || mailLeft_() < 1)
    return { ok: false, error: 'Too many codes sent. Try again later, or use the calendar button.' };
  var pin = digits_(6);
  CacheService.getScriptCache().put('pin_' + f.code, JSON.stringify({ pin: pin, email: email, hour: hour, tz: zone_(q.tz) }), 1800);
  MailApp.sendEmail({
    to: email, name: SITE_NAME, subject: pin + ' is your laundry reminder code',
    body: 'Type ' + pin + ' on the website to turn on laundry day reminders. It works for 30 minutes.\n\nIf you did not ask for this, ignore this email and nothing will be sent.'
  });
  return { ok: true, sent: true };
}

/** Runs every hour. Sends each family its reminder. */
function hourlyJob() {
  var now = new Date();
  if (!remindersReady_()) return;
  var sh = book_().getSheetByName(T.fam), last = sh.getLastRow();
  if (last < 2) return;
  var rows = sh.getRange(2, 1, last - 1, FAM_HEAD.length).getValues(), left = mailLeft_();
  for (var i = 0; i < rows.length && left > 0; i++) {
    var r = rows[i];
    if (r[F.status] !== 'on' || !r[F.email]) continue;
    try {
      var job = dueReminder_(r, now);
      if (!job) continue;
      // Look the family up again: they may have stopped or moved rows since this run began.
      var f = findFamily_(r[F.code]);
      if (!f || f.row[F.status] !== 'on') continue;
      sendReminder_(f.row[F.email], job.names, job.tomorrow, f.row[F.stop], f.code);
      sh.getRange(f.at, F.sent + 1).setValue(job.stamp);
      left--;
    } catch (err) {
      console.error('Reminder failed on row ' + (i + 2) + ': ' + err);
    }
  }
}

function dueReminder_(r, now) {
  var tz = zone_(r[F.tz]), hour = Number(r[F.hour]), h = Number(Utilities.formatDate(now, tz, 'H'));
  if (h < hour || h > hour + 2) return null;
  var stamp = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  if (String(r[F.sent]) === stamp) return null;
  var tomorrow = hour >= 12;
  var day = Number(Utilities.formatDate(now, tz, 'u')) - 1; // 0 = Monday
  if (tomorrow) day = (day + 1) % 7;
  var done = tomorrow ? {} : (parse_(r[F.ticks], {})[stamp] || {});
  var names = parse_(r[F.plan], { baskets: [] }).baskets.filter(function (b) { return b.days.indexOf(day) > -1 && done[b.id] !== 15; }).map(function (b) { return b.name; });
  return names.length ? { names: names, tomorrow: tomorrow, stamp: stamp } : null;
}

// Amazon does not allow affiliate links inside emails, so these link only to your website.
function sendReminder_(to, names, tomorrow, stopKey, code) {
  var site = siteUrl_(), board = site + (code ? '#family=' + code : ''), who = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  var when = tomorrow ? 'Tomorrow' : 'Today', stop = site + '?stop=' + stopKey;
  var steps = tomorrow ? ['Bring the dirty basket to the washer tonight.', 'Check pockets.', 'Spray any stains.'] : ['Wash it.', 'Dry it. Empty the lint screen.', 'Dump it in the clean basket. Hang only what wrinkles.', 'Reset: both baskets back in their spots.'];
  MailApp.sendEmail({
    to: to, name: SITE_NAME, subject: when + ' is laundry day for ' + who,
    body: when + ' is laundry day for ' + who + '.\n\n' + steps.join('\n') + '\n\nCheck it off: ' + board + '\n\nStop these emails: ' + stop,
    htmlBody: '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#12235A">' +
      '<div style="background:#D3EAFB;padding:24px;border-radius:12px"><h1 style="margin:0 0 12px;font-size:24px">' + when + ': ' + esc_(who) + '</h1>' +
      '<ol style="font-size:16px;line-height:1.7;padding-left:22px;margin:0 0 20px"><li>' + steps.join('</li><li>') + '</li></ol>' +
      '<a href="' + esc_(board) + '" style="background:#FFD02E;color:#12235A;font-weight:bold;text-decoration:none;padding:12px 20px;border-radius:8px;display:inline-block">Open our laundry board</a></div>' +
      '<p style="font-size:13px;color:#4A5A85">You asked for this on ' + esc_(site) + '. <a href="' + esc_(stop) + '" style="color:#4A5A85">Stop these emails</a></p></div>'
  });
}

function sendSampleReminder() {
  var me = Session.getEffectiveUser().getEmail();
  if (!siteUrl_()) { book_().toast('First type your website address on the Settings tab.', SITE_NAME, 8); return; }
  sendReminder_(me, ['Kid 1'], false, 'sample');
  book_().toast('Sample sent to ' + me, SITE_NAME, 6);
}
