/**
 * @OnlyCurrentDoc
 *
 * THE NO-FOLD LAUNDRY LOOP - Google Apps Script
 *
 * The line above limits this script to this one Google Sheet.
 * It cannot open your other files and it does not use your email.
 *
 * FIRST TIME:
 *   1. In your Google Sheet click Extensions > Apps Script.
 *   2. Delete what is there, paste this whole file, click Save.
 *   3. Pick setupEverything in the menu at the top, click Run, and approve once.
 *   4. Click Deploy and follow step 1 on the Start Here tab.
 *
 * Running setupEverything again is safe. It never erases your data.
 * Email reminders are optional and live in their own file, Reminders.gs.
 */

var SITE_NAME = 'The No-Fold Laundry Loop';
var TIME_ZONE = 'America/Chicago';
var C = { ink: '#12235A', sky: '#D3EAFB', sun: '#FFD02E', blue: '#1F4FD8', peg: '#D93A32', white: '#FFFFFF', pale: '#F3F9FE', green: '#CDEFD9' };
var T = {
  start: 'Start Here', give: 'Give to Families', dash: 'Dashboard', track: 'Weekly Laundry Tracker', rules: 'System Rules & Setup',
  hist: 'Week History', prod: 'Products', insta: 'Instagram Posts', set: 'Settings', fam: 'Families', act: 'Activity'
};
var FAM_HEAD = ['Family code', 'Created', 'Last active', 'Baskets', 'Loads finished', 'Version', 'Plan (do not edit)', 'Check marks (do not edit)',
  'Reminder email', 'Reminder status', 'Reminder hour', 'Time zone', 'Last reminder sent', 'Stop key', 'Login email', 'Login salt (do not edit)', 'Password, scrambled (do not edit)', 'Doom Bin (do not edit)', 'Mornings (do not edit)'];
var F = { code: 0, created: 1, active: 2, baskets: 3, loads: 4, rev: 5, plan: 6, ticks: 7, email: 8, status: 9, hour: 10, tz: 11, sent: 12, stop: 13, login: 14, salt: 15, hash: 16, bin: 17, morn: 18 };
var DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

var PRODUCTS = [
 {
  "group": "Start",
  "id": "baskets",
  "name": "Matching laundry baskets",
  "why": "The whole system runs on two per person: one filling up, one emptying out. Matching ones stack neatly.",
  "qty": "2 per person",
  "search": "stackable laundry baskets set"
 },
 {
  "group": "Start",
  "id": "socks",
  "name": "One-style sock packs",
  "why": "One brand and one color per person, so any two socks are a pair. Buy it all in one go so they match.",
  "qty": "1 pack per person",
  "search": "crew socks 12 pack same color"
 },
 {
  "group": "Start",
  "id": "bins",
  "name": "Open-top drawer bins",
  "why": "Clothes get tossed in, not stacked. One bin each for tops, bottoms, pajamas and underwear.",
  "qty": "4 per person",
  "search": "dresser drawer organizer bins large clothes"
 },
 {
  "group": "Start",
  "id": "labels",
  "name": "Clip-on basket labels",
  "why": "Two identical baskets need a clear Clean and Dirty, or somebody will wash the clean one.",
  "qty": "2 per person",
  "search": "clip on basket labels reusable"
 },
 {
  "group": "Start",
  "id": "hangers",
  "name": "Slim non-slip hangers",
  "why": "Only the wrinkly things get hung: button-downs, dresses, uniforms. A small pack each is plenty.",
  "qty": "1 pack per person",
  "search": "slim velvet hangers kids and adult"
 },
 {
  "group": "Start",
  "id": "hook",
  "name": "Over-the-door hook or valet rod",
  "why": "Gives the hang-only clothes a landing spot right by the dryer, so they never hit the basket.",
  "qty": "1 for the house",
  "search": "over the door laundry hanger valet rod"
 },
 {
  "group": "Start",
  "id": "detergent",
  "name": "Liquid detergent with a measuring cap",
  "why": "Smaller one-person loads need less soap. A cap lets you pour for the load you actually have.",
  "qty": "1 for the house",
  "search": "free and clear liquid laundry detergent"
 },
 {
  "group": "Start",
  "id": "board",
  "name": "Magnetic dry-erase week board",
  "why": "Goes on the washer or fridge so nobody has to ask whose day it is.",
  "qty": "1 for the house",
  "search": "magnetic dry erase weekly calendar fridge"
 },
 {
  "group": "Surprise",
  "id": "catcher",
  "name": "Color catcher sheets",
  "why": "Sorting by person means darks and lights share a wash. These grab loose dye. Still wash brand-new darks alone first.",
  "qty": "1 box for the house",
  "search": "color catcher laundry sheets"
 },
 {
  "group": "Surprise",
  "id": "mesh",
  "name": "Zippered mesh bags",
  "why": "Tiny socks, bras and tights vanish or tangle in a mixed load. Clip one to each hamper.",
  "qty": "1 per person",
  "search": "mesh laundry bags zippered delicates"
 },
 {
  "group": "Surprise",
  "id": "stain",
  "name": "Enzyme stain spray",
  "why": "With a week between washes, stains sit longer. Spray them the day they happen and toss them in the basket.",
  "qty": "1 for the house",
  "search": "enzyme laundry stain remover spray"
 },
 {
  "group": "Surprise",
  "id": "wrinkle",
  "name": "Wrinkle-release spray",
  "why": "Your no-fold insurance for picture day. Mist, smooth with your hands, hang for a few minutes.",
  "qty": "1 for the house",
  "search": "wrinkle release spray for clothes"
 },
 {
  "group": "Surprise",
  "id": "timer",
  "name": "Loud magnetic timer",
  "why": "A load forgotten in the washer is what breaks the loop. Stick this on the machine where everyone hears it.",
  "qty": "1 for the house",
  "search": "magnetic digital timer loud"
 },
 {
  "group": "Surprise",
  "id": "lock",
  "name": "Childproof cabinet lock",
  "why": "Once kids help with laundry, they are around the detergent. Soap and packets belong locked up and out of sight.",
  "qty": "1 for the house",
  "search": "child safety cabinet locks"
 },
 {
  "group": "Surprise",
  "id": "vent",
  "name": "Dryer vent cleaning brush",
  "why": "A wash every day means lint builds up faster. Empty the screen each load and clear the duct too.",
  "qty": "1 for the house",
  "search": "dryer vent cleaning kit brush"
 },
 {
  "group": "Surprise",
  "id": "lint",
  "name": "Magnetic lint bin",
  "why": "If there is no trash can by the dryer, nobody empties the lint screen. This sticks to the side.",
  "qty": "1 for the house",
  "search": "magnetic lint bin for dryer"
 },
 {
  "group": "Surprise",
  "id": "cleaner",
  "name": "Washing machine cleaner",
  "why": "A machine that runs most days can start to smell, and so do the clothes. Check your washer manual for how often.",
  "qty": "1 for the house",
  "search": "washing machine cleaner tablets"
 },
 {
  "group": "Surprise",
  "id": "marker",
  "name": "Fabric marker",
  "why": "Siblings with the same shirt? One dot on the tag for the oldest, two for the next. Add a dot when it is handed down.",
  "qty": "1 for the house",
  "search": "permanent fabric marker laundry labels"
 },
 {
  "group": "Surprise",
  "id": "tote",
  "name": "Lidded tote for outgrown clothes",
  "why": "Wash day is when you notice what no longer fits. Drop it in the tote instead of back in the drawer.",
  "qty": "1 for the house",
  "search": "storage tote with lid clothes"
 },
 {
  "group": "Surprise",
  "id": "leak",
  "name": "Water leak alarm",
  "why": "More loads, more chances for a hose to drip. A small battery alarm behind the washer tells you early.",
  "qty": "1 for the house",
  "search": "water leak detector alarm battery washing machine"
 }
];

/* ---------- MENU ---------- */

function onOpen() {
  var menu = SpreadsheetApp.getUi().createMenu('Laundry Loop')
    .addItem('Set up everything', 'setupEverything')
    .addItem('Make private links for new families', 'makeFamilyLinks')
    .addItem('Reset the password for the selected family', 'resetFamilyPassword')
    .addItem('Test everything', 'testEverything')
    .addSeparator()
    .addItem('Save this week and start a new one', 'startNewWeek');
  if (typeof sendSampleReminder === 'function') menu.addItem('Email me a sample reminder', 'sendSampleReminder');
  menu.addToUi();
  try { rollWeek_(); } catch (err) { console.error(err); }
}

/* ---------- SETUP ---------- */

function setupEverything() {
  var ss = book_();
  ss.setSpreadsheetTimeZone(TIME_ZONE);
  var props = PropertiesService.getDocumentProperties(), old = ss.getSheetByName(T.start);
  if (old && props.getProperty('guide') !== '2' && props.getProperty('tab_' + T.start) === String(old.getSheetId()) && ss.getSheetByName(T.fam)) ss.deleteSheet(old);
  buildTab_(ss, T.start, buildStart_);
  props.setProperty('guide', '2');
  buildTab_(ss, T.give, buildGive_);
  buildTab_(ss, T.dash, buildDashboard_);
  buildTab_(ss, T.track, buildTracker_);
  buildTab_(ss, T.rules, buildRules_);
  buildTab_(ss, T.hist, buildHistory_);
  buildTab_(ss, T.prod, buildProducts_);
  buildTab_(ss, T.insta, buildInstagram_);
  buildTab_(ss, T.set, buildSettings_);
  buildTab_(ss, T.fam, buildFamilies_);
  buildTab_(ss, T.act, buildActivity_);

  famHeaders_(ss.getSheetByName(T.fam)); // adds the login columns to a Sheet made before logins existed

  // Dashboard formulas point at tabs made after it, so write them last.
  fillDashboard_(ss.getSheetByName(T.dash));

  var order = [T.start, T.give, T.dash, T.track, T.rules, T.hist, T.prod, T.insta, T.set, T.fam, T.act];
  order.forEach(function (name, i) {
    ss.setActiveSheet(ss.getSheetByName(name));
    ss.moveActiveSheet(i + 1);
  });
  ss.setActiveSheet(ss.getSheetByName(T.start));
  rollWeek_();
  ss.toast('All 11 tabs are ready. Follow the steps on the Start Here tab.', SITE_NAME, 10);
}

/** Builds a tab once. A tab of the same name that this script did not make is kept and renamed "Old - ...". */
function buildTab_(ss, name, builder) {
  var props = PropertiesService.getDocumentProperties();
  var key = 'tab_' + name;
  var sh = ss.getSheetByName(name);
  if (sh && props.getProperty(key) === String(sh.getSheetId())) return;
  if (sh && props.getProperty(key) === 'building ' + sh.getSheetId()) {
    ss.deleteSheet(sh); // left half done by a run that was interrupted
  } else if (sh) {
    var old = 'Old - ' + name, n = 2;
    while (ss.getSheetByName(old)) old = 'Old ' + (n++) + ' - ' + name;
    sh.setName(old);
  }
  sh = ss.insertSheet(name);
  props.setProperty(key, 'building ' + sh.getSheetId());
  builder(sh);
  props.setProperty(key, String(sh.getSheetId()));
}

function book_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function title_(sh, text, sub, cols) {
  sh.setHiddenGridlines(true);
  sh.setColumnWidth(1, 24);
  sh.getRange(1, 1, 2, cols + 1).setBackground(C.ink);
  sh.getRange(1, 2).setValue(text).setFontSize(18).setFontWeight('bold').setFontColor(C.sun);
  sh.getRange(2, 2).setValue(sub).setFontSize(11).setFontColor(C.white);
  sh.setRowHeight(1, 40);
  sh.setRowHeight(2, 28);
}

function head_(range) {
  range.setBackground(C.blue).setFontColor(C.white).setFontWeight('bold').setVerticalAlignment('middle').setWrap(true);
}

function body_(range) {
  range.setVerticalAlignment('middle').setWrap(true).setFontColor(C.ink)
    .setBorder(true, true, true, true, true, true, '#B9CFE4', SpreadsheetApp.BorderStyle.SOLID);
}

function widths_(sh, list) {
  list.forEach(function (w, i) { sh.setColumnWidth(i + 2, w); });
}

function buildStart_(sh) {
  title_(sh, 'START HERE', 'Do these in order. Tick each box as you finish.', 4);
  widths_(sh, [60, 260, 620, 70]);
  var rows = [
    ['1', 'Publish the script', 'In Apps Script click Deploy (top right) > New deployment. Click the gear and choose Web app. Set "Execute as" to Me. Set "Who has access" to Anyone. Click Deploy. You already approved the script, so if Google asks again just choose the same account and click Allow. Then click Copy under Web app URL.'],
    ['2', 'Paste that link into the website', 'Open github.com/pickledbee/Laundryloop and click index.html. Click the pencil at the top right of the file. Near the very top find  var API_URL = "";  and paste your link between the two quote marks. Click the green Commit changes button, then Commit changes again.'],
    ['3', 'Turn the website on', 'In the same repository click Settings > Pages (left side). Under Branch pick main, then click Save. Wait about two minutes and refresh. Your website address appears at the top.'],
    ['4', 'Connect your domain (when you have one)', 'On the same Pages screen type your domain in Custom domain and click Save. At Namecheap open Domain List > Manage > Advanced DNS. Delete the old parking records. Add four A Records, Host @, with values 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153. Add one CNAME Record, Host www, value pickledbee.github.io. When GitHub shows the check mark, tick Enforce HTTPS.'],
    ['5', 'Update your website address', 'Open the Settings tab. If you connected a domain, replace the website address there BEFORE you hand out family links.'],
    ['6', 'Invite families', 'Send everyone the same website address. Each family makes its own login there and sees only its own board. You do not have to do anything in this Sheet.'],
    ['7', 'Test it', 'In the menu above click Laundry Loop > Test everything. The results show up below.'],
    ['!', 'If you ever change the script', 'Click Deploy > Manage deployments > the pencil > Version: New version > Deploy. Your link stays the same. Do not click New deployment again, because that makes a different link.'],
    ['!', 'A family forgot their password', 'Open the Families tab, click anywhere in their row (look for their login email), then click Laundry Loop > Reset the password for the selected family. Send the new password to that same email address, so only the real owner gets it.'],
    ['!', 'Keep this Sheet private', 'It holds family plans and login emails from your visitors. Do not share it. Passwords are scrambled, so nobody can read them here, including you.']
  ];
  sh.getRange(4, 2, 1, 4).setValues([['Step', 'What', 'How', 'Done']]);
  head_(sh.getRange(4, 2, 1, 4));
  sh.getRange(5, 2, rows.length, 3).setValues(rows);
  body_(sh.getRange(5, 2, rows.length, 4));
  sh.getRange(5, 3, rows.length, 1).setFontWeight('bold');
  sh.getRange(5, 2, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
  sh.getRange(5, 5, 7, 1).insertCheckboxes().setHorizontalAlignment('center');
  sh.getRange(12, 2, 3, 4).setBackground('#FFF3C4');
  sh.getRange(16, 2).setValue('Test results').setFontWeight('bold').setFontColor(C.ink);
  sh.getRange(17, 2).setValue('Not run yet. Click Laundry Loop > Test everything.').setFontColor(C.ink);
  sh.setTabColor(C.sun);
}

function buildGive_(sh) {
  title_(sh, 'GIVE TO FAMILIES', 'Type a family and their people, then click Laundry Loop > Make private links for new families.', 6);
  widths_(sh, [200, 330, 420, 170, 130, 200]);
  sh.getRange(4, 2, 1, 6).setValues([['Family name', 'People (commas between names)', 'Their private link', 'Family code', 'Made on', 'Your notes']]);
  head_(sh.getRange(4, 2, 1, 6));
  body_(sh.getRange(5, 2, 100, 6));
  sh.getRange(5, 2, 100, 2).setBackground('#FFF9DF');
  sh.getRange(5, 5, 100, 1).setNumberFormat('@');
  sh.getRange('B4').setNote('Shown at the top of their board.');
  sh.getRange('C4').setNote('Example: Maya, Eli, Parents. A towels and bedding day is added for them. They can change everything on their board.');
  sh.getRange('D4').setNote('Anyone with this link can open and change that one board, and no other. To shut a link off, delete that family\'s row on the Families tab.');
  sh.setFrozenRows(4);
  sh.setTabColor(C.sun);
}

/** Makes one private board for every family on the Give to Families tab that has no link yet. */
function makeFamilyLinks() {
  var ss = book_(), sh = ss.getSheetByName(T.give), site = siteUrl_(), made = 0;
  if (!sh) { ss.toast('Run Set up everything first.', SITE_NAME, 8); return; }
  if (!site) { ss.toast('First type your website address on the Settings tab.', SITE_NAME, 8); return; }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = sh.getRange(5, 2, Math.max(sh.getLastRow() - 4, 1), 4).getValues();
    rows.forEach(function (r, i) {
      var name = text_(r[0], 40);
      if (!name || r[2] || r[3]) return;
      var f = addFamily_(starterPlan_(name, String(r[1])), {});
      sh.getRange(5 + i, 4, 1, 3).setValues([[site + '#family=' + f.code, f.code, new Date()]]);
      sh.getRange(5 + i, 6).setNumberFormat('mmm d, yyyy');
      made++;
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  ss.toast(made ? made + (made === 1 ? ' private link is' : ' private links are') + ' ready to send.' : 'No new families found. Type a name in the yellow area first.', SITE_NAME, 8);
}

function starterPlan_(title, people) {
  var names = people.split(/[,;\n]/).map(function (n) { return text_(n, 24); }).filter(String).slice(0, 11);
  if (!names.length) names = ['Kid 1', 'Kid 2', 'Parents'];
  var socks = ['black', 'gray', 'blue', 'navy', 'green', 'red', 'pink', 'purple', 'white'];
  var baskets = names.map(function (n, i) {
    var grown = /^(parents?|mom|dad|mum|mama|papa|grandma|grandpa|adults?)$/i.test(n);
    return { id: 'b' + i, name: n, kind: grown ? 'adult' : 'kid', days: [i % 4], sock: socks[i % socks.length], hang: '' };
  });
  baskets.push({ id: 'linens', name: 'Towels & bedding', kind: 'linens', days: [4], sock: '', hang: '' });
  return cleanPlan_({ title: title, baskets: baskets, washDays: [0, 1, 2, 3, 4] });
}

function buildTracker_(sh) {
  title_(sh, 'THE 15-MINUTE NO-FOLD LAUNDRY LOOP', 'Your own family tracker. It saves to Week History and clears the first time you open this Sheet each week.', 9);
  widths_(sh, [120, 170, 160, 90, 90, 110, 110, 150, 320]);
  sh.getRange('B4').setValue('Weekly progress');
  sh.getRange('D4').setValue('Loads finished');
  sh.getRange('F4').setValue('Today');
  sh.getRange('B4:J4').setFontWeight('bold').setFontColor(C.ink).setBackground(C.sky);
  sh.getRange('B5').setFormula('=IFERROR(COUNTIF(E8:H14,TRUE)/(4*COUNTA(C8:C14)),0)').setNumberFormat('0%');
  sh.getRange('C5').setFormula('=SPARKLINE(B5,{"charttype","bar";"max",1;"color1","' + C.blue + '"})');
  sh.getRange('D5').setFormula('=COUNTIFS(E8:E14,TRUE,F8:F14,TRUE,G8:G14,TRUE,H8:H14,TRUE)&" of "&COUNTA(C8:C14)');
  sh.getRange('F5').setFormula('=IFERROR(TEXTJOIN(", ",TRUE,FILTER(C8:C14,B8:B14=TEXT(TODAY(),"dddd"),C8:C14<>"")),"No load today")');
  sh.getRange('B5:J5').setFontSize(16).setFontWeight('bold').setFontColor(C.ink).setBackground(C.pale);
  sh.setRowHeight(5, 42);

  sh.getRange(7, 2, 1, 9).setValues([['Wash day', 'Family member', 'Sock brand and color', 'Washed', 'Dried', 'In clean basket', 'Baskets reset', 'Status', 'Hang these only']]);
  head_(sh.getRange(7, 2, 1, 9));
  var rows = [
    ['Monday', 'Family Member 1', 'Nike - all black', 'School shirts'],
    ['Tuesday', 'Family Member 2', 'Hanes - all white', 'Nothing, straight to open bins'],
    ['Wednesday', 'Family Member 3', 'Adidas - all gray', 'Dresses'],
    ['Thursday', 'Parents', 'Bombas - all navy', 'Button-downs and slacks'],
    ['Friday', 'Towels & Bedding', 'No socks', 'Roll the towels, put clean sheets straight on the bed'],
    ['Saturday', '', '', ''],
    ['Sunday', '', '', '']
  ];
  rows.forEach(function (r, i) {
    var n = 8 + i;
    sh.getRange(n, 2, 1, 3).setValues([[r[0], r[1], r[2]]]);
    sh.getRange(n, 10).setValue(r[3]);
    sh.getRange(n, 9).setFormula('=IF(C' + n + '="","",IF(COUNTIF(E' + n + ':H' + n + ',TRUE)=4,"Done",IF(COUNTIF(E' + n + ':H' + n + ',TRUE)=0,"Waiting",COUNTIF(E' + n + ':H' + n + ',TRUE)&" of 4 steps")))');
  });
  body_(sh.getRange(8, 2, 7, 9));
  sh.getRange(8, 5, 7, 4).insertCheckboxes().setHorizontalAlignment('center');
  sh.getRange(8, 2, 7, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(DAYS, true).build());
  var area = sh.getRange(8, 2, 7, 9);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$I8="Done"').setBackground(C.green).setRanges([area]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($C8<>"",$B8=TEXT(TODAY(),"dddd"))').setBackground('#FFF0B3').setRanges([area]).build()
  ]);
  sh.setFrozenRows(7);
  sh.setTabColor(C.blue);
}

function buildRules_(sh) {
  title_(sh, 'SYSTEM RULES & SETUP', 'The four rules, the one-time setup, and who can do what.', 5);
  widths_(sh, [60, 240, 480, 360, 70]);
  var rules = [
    ['1', 'One person, one wash day', 'Each person has their own hamper and their own day. Towels and bedding get a day too.', 'No sorting. Everything in the load belongs to one person.'],
    ['2', 'Stop folding everyday clothes', 'Tees, shorts, pajamas, underwear and socks go straight to the clean basket or open bins. Hang only what wrinkles.', 'The slowest part of laundry is gone.'],
    ['3', 'Two baskets each', 'Clean is always clean and Dirty is always dirty. On wash day, wash what is in Dirty, dump it in Clean, and put both baskets back.', 'Nothing to put away. They wear clothes out of the clean basket all week.'],
    ['4', 'The same-sock shortcut', 'One brand and one color of sock per person.', 'Any two socks are a pair.']
  ];
  sh.getRange(4, 2, 1, 4).setValues([['#', 'Rule', 'How it works', 'What you get']]);
  head_(sh.getRange(4, 2, 1, 4));
  sh.getRange(5, 2, 4, 4).setValues(rules);
  body_(sh.getRange(5, 2, 4, 4));
  sh.getRange(5, 3, 4, 1).setFontWeight('bold');

  var setup = [
    ['1', 'Pick the days', 'One day per person and one for towels and bedding. Leave at least one day empty for catching up.', ''],
    ['2', 'Get two matching baskets each', 'Label one Clean and one Dirty.', ''],
    ['3', 'Switch to one sock style each', 'Donate the odd ones. Buy about 10 to 12 matching pairs per person.', ''],
    ['4', 'Put open bins in the drawers', 'Tops, bottoms, pajamas, underwear. No stacks.', ''],
    ['5', 'Post the week', 'Print the fridge chart from your website and put it by the washer.', ''],
    ['6', 'Make it safe', 'Detergent locked up and out of reach. Lint screen emptied every load.', '']
  ];
  sh.getRange(11, 2, 1, 5).setValues([['Step', 'One-time setup', 'Details', 'Notes', 'Done']]);
  head_(sh.getRange(11, 2, 1, 5));
  sh.getRange(12, 2, setup.length, 4).setValues(setup);
  body_(sh.getRange(12, 2, setup.length, 5));
  sh.getRange(12, 3, setup.length, 1).setFontWeight('bold');
  sh.getRange(12, 6, setup.length, 1).insertCheckboxes().setHorizontalAlignment('center');

  var ages = [
    ['3-5', 'Little helpers', 'Put dirty clothes in the dirty basket. Toss clean clothes into the bins.', 'Keep washer and dryer doors closed and detergent locked away.'],
    ['6-8', 'Basket carriers', 'Carry their basket on wash day, load the washer, move the baskets at the end.', 'A grown-up adds the detergent.'],
    ['9-12', 'Loop runners', 'Run their own load with a reminder. Hang the few things that wrinkle.', 'A grown-up adds the detergent and checks the lint screen.'],
    ['Teens', 'On their own', 'The whole loop, start to finish, on their own day.', 'Teach the lint screen first.']
  ];
  sh.getRange(20, 2, 1, 4).setValues([['Age', 'Job', 'What they do', 'What stays with you']]);
  head_(sh.getRange(20, 2, 1, 4));
  sh.getRange(21, 2, 4, 1).setNumberFormat('@');
  sh.getRange(21, 2, 4, 4).setValues(ages);
  body_(sh.getRange(21, 2, 4, 4));
  sh.setTabColor(C.blue);
}

function buildHistory_(sh) {
  title_(sh, 'WEEK HISTORY', 'One line per week, saved the first time you open this Sheet in a new week.', 4);
  widths_(sh, [160, 140, 140, 140]);
  sh.getRange(4, 2, 1, 4).setValues([['Week ending', 'Loads finished', 'Loads planned', 'Steps done']]);
  head_(sh.getRange(4, 2, 1, 4));
  sh.setFrozenRows(4);
  sh.setTabColor(C.blue);
}

function buildProducts_(sh) {
  title_(sh, 'PRODUCTS', 'Your website shop reads this list. Change it here and the website updates within about 10 minutes. No GitHub needed.', 8);
  widths_(sh, [60, 100, 90, 220, 430, 150, 290, 290]);
  sh.getRange(4, 2, 1, 8).setValues([['Show', 'Section', 'Picture', 'Product', 'Why they need it', 'How many', 'Amazon search words', 'Exact Amazon link (optional)']]);
  head_(sh.getRange(4, 2, 1, 8));
  var rows = PRODUCTS.map(function (p) { return [true, p.group, p.id, p.name, p.why, p.qty, p.search, '']; });
  sh.getRange(5, 2, rows.length, 8).setValues(rows);
  body_(sh.getRange(5, 2, rows.length, 8));
  sh.getRange(5, 2, 60, 1).insertCheckboxes().setHorizontalAlignment('center');
  sh.getRange(5 + rows.length, 2, 60 - rows.length, 1).setValue(false);
  sh.getRange(5, 3, 60, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Start', 'Surprise'], true).build());
  sh.getRange('C4').setNote('Start = "What you need to start".  Surprise = "What you won\'t think of until week two".');
  sh.getRange('D4').setNote('The name of the little drawing on the website. For a new product, reuse one of these names or leave it empty for a plain tag.');
  sh.getRange('G4').setNote('Write it like "2 per person" and the website multiplies it by the size of each family.');
  sh.getRange('I4').setNote('Paste a normal amazon.com product link to send people to one exact product. Your affiliate ID bumblepickleb-20 is added for you. Leave empty to use the search words.');
  sh.setFrozenRows(4);
  sh.setTabColor(C.peg);
}

function buildInstagram_(sh) {
  title_(sh, 'INSTAGRAM POSTS', 'Copy, paste, post. Put your website in your bio. If a post links to products, add #ad or "paid link".', 5);
  widths_(sh, [60, 240, 560, 460, 80]);
  var tags = '#laundryhack #momlife #parentinghacks #homeorganization #nofoldlaundry';
  var rows = [
    ['1', 'The big one (7-slide carousel)',
      '1. Unpopular parenting opinion: folding kids\' clothes is a scam.\n2. The real problem is not washing. It is sorting, folding and one person doing all of it.\n3. Rule 1: everyone gets their own wash day. One person per load means nothing to sort.\n4. Rule 2: no folding tees, shorts, pajamas or socks. Hang only what wrinkles.\n5. Rule 3: two baskets each. Wear from Clean, drop in Dirty. On wash day, Dirty gets washed and refills Clean.\n6. Rule 4: one sock style per person. Any two are a pair.\n7. Save this for Sunday night. Free week planner at the link in bio.',
      'Nobody at school has ever asked if my kid\'s pajamas were folded.\n\nThis is the no-sort, no-fold laundry loop. Four rules and about 15 minutes of hands-on time a day.\n\nWhose day would be Monday at your house?\n\n' + tags],
    ['2', 'The two-basket system (Reel)',
      'Shot 1: full dirty basket, nearly empty clean basket.\nShot 2: dirty clothes go in the washer.\nShot 3: warm clothes get dumped in the clean basket.\nShot 4: both baskets go back in their spots. Walk away.\nText on screen: "That\'s it. That\'s the whole job."',
      'Two baskets per kid. One fills up while the other empties out. On wash day the dirty one gets washed and refills the clean one, so there is nothing left to put away.\n\nPrint free Clean and Dirty labels at the link in bio.\n\n' + tags],
    ['3', 'Same-sock shortcut (4 slides)',
      '1. I have not matched a sock in months.\n2. Every person gets one brand and one color.\n3. Kid A is all black. Kid B is all gray. Parents are all navy.\n4. Grab any two. Done.',
      'The sock bag is gone. What color would each person get at your house?\n\n' + tags],
    ['4', 'What nobody warns you about (6 slides)',
      '1. 5 things you need once everyone has a laundry day.\n2. Color catcher sheets, because darks and lights now share a wash.\n3. A loud timer, because a forgotten wet load breaks the whole system.\n4. A cabinet lock, because the kids are now around the detergent.\n5. A dryer vent brush, because daily loads make more lint.\n6. Wrinkle spray, for picture day.',
      'I wish someone had told me number 3 in week one. Full list at the link in bio. (Contains paid links.)\n\n#ad ' + tags],
    ['5', 'Laundry jobs by age (5 slides)',
      '1. What can your kid actually do on laundry day?\n2. Ages 3 to 5: dirty clothes in the basket, clean clothes tossed in the bins.\n3. Ages 6 to 8: carry the basket, load the washer. You add the soap.\n4. Ages 9 to 12: run the load with a reminder. You still add the soap.\n5. Teens: the whole loop, on their own day.',
      'Detergent stays locked up and with the grown-ups. The rest can be theirs. What age did yours start?\n\n' + tags],
    ['6', 'The math (3 slides)',
      '1. Five loads a week at 20 minutes of sorting and folding each.\n2. Drop that to 5 minutes and you get back 75 minutes a week.\n3. That is 65 hours a year. Put your own numbers in at the link in bio.',
      'What would you do with 65 hours?\n\n' + tags],
    ['7', 'Missed your day? (Story)',
      '"It is Thursday and Tuesday\'s laundry is still in the hall."\nNext story: "Nobody panic. That is what the empty day is for."',
      'Leave one day a week with no laundry on it. That is the catch-up day, and it is why this system survives real life.']
  ];
  sh.getRange(4, 2, 1, 5).setValues([['#', 'Post', 'Words on the slides', 'Caption', 'Posted']]);
  head_(sh.getRange(4, 2, 1, 5));
  sh.getRange(5, 2, rows.length, 4).setValues(rows);
  body_(sh.getRange(5, 2, rows.length, 5));
  sh.getRange(5, 2, rows.length, 5).setVerticalAlignment('top');
  sh.getRange(5, 3, rows.length, 1).setFontWeight('bold');
  sh.getRange(5, 6, rows.length, 1).insertCheckboxes().setHorizontalAlignment('center');
  sh.setFrozenRows(4);
  sh.setTabColor(C.peg);
}

function buildSettings_(sh) {
  title_(sh, 'SETTINGS', 'Only change the yellow boxes.', 3);
  widths_(sh, [240, 380, 520]);
  sh.getRange(4, 2, 1, 3).setValues([['Setting', 'Your answer', 'What it does']]);
  head_(sh.getRange(4, 2, 1, 3));
  var rows = [
    ['Website address', 'https://pickledbee.github.io/Laundryloop/', 'Full address starting with https://. Used for family links and reminder emails. Change it when you connect your own domain.'],
    ['Reminder emails', 'On', 'Optional. Works only after you add the Reminders.gs file. A regular Gmail account can send about 100 emails a day, and the script stops safely before that.'],
    ['Emails to keep in reserve', 10, 'The script never uses your last few emails of the day, so your other scripts keep working.'],
    ['Visitors can make their own board', 'On', 'On: anyone on your website can make a private board. Off: only you can, from the Give to Families tab.']
  ];
  sh.getRange(5, 2, 4, 3).setValues(rows);
  body_(sh.getRange(5, 2, 4, 3));
  sh.getRange(5, 3, 4, 1).setBackground('#FFF0B3').setFontWeight('bold').setHorizontalAlignment('left');
  ['C6', 'C8'].forEach(function (a) { sh.getRange(a).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['On', 'Off'], true).build()); });
  sh.setTabColor(C.sun);
}

function buildFamilies_(sh) {
  famHeaders_(sh);
  sh.getRange(1, 1, sh.getMaxRows(), 1).setNumberFormat('@');
  sh.getRange(2, F.sent + 1, sh.getMaxRows() - 1, 1).setNumberFormat('@');
  sh.getRange(1, F.plan + 1, sh.getMaxRows(), 2).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.setColumnWidth(1, 150);
  sh.setColumnWidth(F.email + 1, 220);
  sh.setFrozenRows(1);
  sh.setTabColor('#8A97B8');
}

function famHeaders_(sh) {
  sh.getRange(1, 1, 1, FAM_HEAD.length).setValues([FAM_HEAD]);
  head_(sh.getRange(1, 1, 1, FAM_HEAD.length));
  sh.getRange(2, F.login + 1, sh.getMaxRows() - 1, 5).setNumberFormat('@').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.setColumnWidth(F.login + 1, 220);
}

function buildActivity_(sh) {
  sh.getRange(1, 1, 1, 3).setValues([['When', 'What happened', 'Detail']]);
  head_(sh.getRange(1, 1, 1, 3));
  sh.setColumnWidth(1, 170);
  sh.setColumnWidth(2, 170);
  sh.setColumnWidth(3, 320);
  sh.getRange(2, 1, sh.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd h:mm am/pm');
  sh.setFrozenRows(1);
  sh.setTabColor('#8A97B8');
}

function buildDashboard_(sh) {
  title_(sh, 'WEBSITE DASHBOARD', 'Updates itself. Nothing to type here.', 8);
  widths_(sh, [150, 150, 150, 150, 40, 300, 90]);
  sh.setTabColor(C.sun);
}

function fillDashboard_(sh) {
  if (sh.getRange('B4').getValue()) return;
  sh.getRange('B4:E4').setValues([['Families saved', 'Getting reminders', 'Loads finished', 'Shop clicks']]);
  sh.getRange('B4:E4').setFontWeight('bold').setFontColor(C.ink).setBackground(C.sky).setHorizontalAlignment('center');
  sh.getRange('B5').setFormula('=COUNTA(Families!A2:A)');
  sh.getRange('C5').setFormula('=COUNTIF(Families!J2:J,"on")');
  sh.getRange('D5').setFormula('=COUNTIF(Activity!B2:B,"load finished")');
  sh.getRange('E5').setFormula('=COUNTIF(Activity!B2:B,"shop click")');
  sh.getRange('B5:E5').setFontSize(24).setFontWeight('bold').setFontColor(C.ink).setBackground(C.pale).setHorizontalAlignment('center');
  sh.setRowHeight(5, 56);

  sh.getRange('B7:E7').setValues([['Day', 'Visits', 'Loads finished', 'Shop clicks']]);
  head_(sh.getRange('B7:E7'));
  for (var i = 0; i < 14; i++) {
    var r = 8 + i;
    sh.getRange(r, 2).setFormula('=TODAY()-' + (13 - i)).setNumberFormat('ddd, mmm d');
    ['visit', 'load finished', 'shop click'].forEach(function (what, k) {
      sh.getRange(r, 3 + k).setFormula('=COUNTIFS(Activity!$B$2:$B,"' + what + '",Activity!$A$2:$A,">="&$B' + r + ',Activity!$A$2:$A,"<"&$B' + r + '+1)');
    });
  }
  body_(sh.getRange('B8:E21'));
  sh.getRange('C8:E21').setHorizontalAlignment('center');

  sh.getRange('G7:H7').setValues([['Most clicked products', 'Clicks']]);
  head_(sh.getRange('G7:H7'));
  sh.getRange('G8').setFormula('=IFERROR(QUERY(Activity!A2:C,"select C, count(A) where B = \'shop click\' group by C order by count(A) desc limit 14 label count(A) \'\'",0),"No clicks yet")');
  sh.getRange('G8:H21').setFontColor(C.ink);

  sh.insertChart(sh.newChart().setChartType(Charts.ChartType.COLUMN)
    .addRange(sh.getRange('B7:E21')).setNumHeaders(1).setPosition(23, 2, 0, 0)
    .setOption('title', 'Last 14 days').setOption('colors', [C.blue, '#2E9E6B', C.peg])
    .setOption('width', 760).setOption('height', 300).build());
}

/* ---------- YOUR OWN WEEKLY TRACKER ---------- */

/** Returns the Monday of this week, like 2026-12-14. */
function monday_() {
  var now = new Date(), d = Number(Utilities.formatDate(now, TIME_ZONE, 'u')) - 1;
  return Utilities.formatDate(new Date(now.getTime() - d * 864e5), TIME_ZONE, 'yyyy-MM-dd');
}

/** If a new week has begun since the Sheet was last opened, saves the old week and clears the boxes. */
function rollWeek_() {
  var props = PropertiesService.getDocumentProperties(), was = props.getProperty('week'), now = monday_();
  if (was === now) return;
  if (was) startNewWeek(was);
  props.setProperty('week', now);
}

/** Saves the week to Week History, then clears the check boxes. */
function startNewWeek(week) {
  var start = (typeof week === 'string' ? week : monday_()).split('-').map(Number);
  var sunday = new Date(start[0], start[1] - 1, start[2] + 6, 12);
  var ss = book_();
  var sh = ss.getSheetByName(T.track), hist = ss.getSheetByName(T.hist);
  if (!sh || !hist) return;
  var rows = sh.getRange(8, 2, 7, 7).getValues();
  var planned = 0, finished = 0, steps = 0;
  rows.forEach(function (r) {
    if (!r[1]) return;
    planned++;
    var n = r.slice(3, 7).filter(function (v) { return v === true; }).length;
    steps += n;
    if (n === 4) finished++;
  });
  if (steps > 0) {
    var at = Math.max(hist.getLastRow(), 4) + 1;
    hist.getRange(at, 2, 1, 4).setValues([[sunday, finished, planned, planned ? steps / (planned * 4) : 0]]);
    hist.getRange(at, 2).setNumberFormat('mmm d, yyyy');
    hist.getRange(at, 5).setNumberFormat('0%');
  }
  sh.getRange(8, 5, 7, 4).setValue(false);
  ss.toast('Week saved. The boxes are clear.', SITE_NAME, 5);
}

/* ---------- WEBSITE CONNECTION ---------- */

function doGet(e) {
  var a = e && e.parameter && e.parameter.action;
  if (a === 'products') return json_({ ok: true, products: readProducts_(), canCreate: canCreate_(), login: true, bin: true, morning: true });
  return json_({ ok: true, app: SITE_NAME, message: 'The script is working.' });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents || '';
    if (raw.length > 60000) return json_({ ok: false, error: 'That is too much to save.' });
    return json_(handle_(JSON.parse(raw)));
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Could not save just now. Try again in a minute.' });
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function handle_(q) {
  if (q.action === 'event') return apiEvent_(q);
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Busy right now. Try again in a minute.' };
  try {
    switch (q.action) {
      case 'create': return apiCreate_(q);
      case 'signup': return apiSignup_(q);
      case 'login': return apiLogin_(q);
      case 'setlogin': return apiSetLogin_(q);
      case 'sync': return apiSync_(q);
      case 'bin': return apiBin_(q);
      case 'morning': return apiMorning_(q);
      case 'remind': return remindersReady_() ? apiRemind_(q) : { ok: false, error: 'Email reminders are not switched on yet. Use the calendar button instead.' };
      case 'confirm': return apiConfirm_(q);
      case 'stop': return apiStop_(q);
      case 'delete': return apiDelete_(q);
    }
    return { ok: false, error: 'Unknown request.' };
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

function apiEvent_(q) {
  if (q.what !== 'visit' && q.what !== 'shop click') return { ok: false };
  if (!allow_('events', 3000, 3600)) return { ok: false };
  log_(q.what, text_(q.detail, 60));
  return { ok: true };
}

function apiCreate_(q) {
  if (!canCreate_()) return { ok: false, error: 'New boards are by invitation. Use the private link you were given.' };
  if (!allow_('create', 100, 3600)) return { ok: false, error: 'Lots of families are signing up right now. Try again in an hour.' };
  var plan = cleanPlan_(q.plan);
  if (!plan.baskets.length) return { ok: false, error: 'Add at least one person first.' };
  return state_(addFamily_(plan, cleanTicks_(q.ticks)));
}

/* ---------- DOOM BIN ---------- */

/** Applies a family's Doom Bin changes in order and sends back the latest board. */
function apiBin_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  var b = parse_(f.row[F.bin], null) || newBin_(), ops = Array.isArray(q.ops) ? q.ops.slice(0, 200) : [];
  ops.forEach(function (o) {
    var before = b.done.paid + b.done.rescued + b.done.given;
    applyBin_(b, o, text_);
    if (b.done.paid + b.done.rescued + b.done.given > before) log_(o.t === 'give' ? 'bin item donated' : 'bin chore done', '');
  });
  if (ops.length) {
    var out = JSON.stringify(b);
    if (out.length > 45000) return { ok: false, error: 'The bins are too full to save. Clear some things out first.' };
    f.row[F.bin] = out;
    f.row[F.active] = new Date();
    saveFamily_(f);
  }
  return { ok: true, bin: b };
}

function applyBin_(b, o, clean) {
  // b is one family's Doom Bin, o is one change. The website and the Sheet both run this same code.
  var id = /^[a-z0-9]{1,12}$/;
  if (!o || typeof o !== 'object') return b;
  var it = id.test(o.id) && Object.prototype.hasOwnProperty.call(b.items, o.id) ? b.items[o.id] : null;
  if (o.t === 'add' && !it && id.test(o.id) && id.test(o.w) && Object.keys(b.items).length < 150) {
    b.items[o.id] = { w: o.w, n: clean(o.n, 40) || 'Something', s: 'bin', d: /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(o.d) ? o.d : '2026-01-01T00:00' };
  } else if (o.t === 'back' && it) {
    b.done[it.s === 'tote' ? 'rescued' : 'paid']++; delete b.items[o.id];
  } else if (o.t === 'undo' && it) {
    delete b.items[o.id];
  } else if (o.t === 'tote' && it && it.s === 'bin') {
    it.s = 'tote'; it.d = /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(o.d) ? o.d : it.d;
  } else if (o.t === 'give' && it && it.s === 'tote') {
    b.done.given++; delete b.items[o.id];
  } else if (o.t === 'set' && o.set && typeof o.set === 'object') {
    var s = o.set, list = function (a, max) { return (Array.isArray(a) ? a : []).slice(0, max).map(function (x) { return clean(x, 60); }).filter(String); };
    var people = (Array.isArray(s.people) ? s.people : []).slice(0, 12).filter(function (p) { return p && id.test(p.id); })
      .map(function (p) { return { id: p.id, name: clean(p.name, 24) || 'Someone', color: Math.abs(Number(p.color) || 0) % 8 }; });
    if (people.length) b.people = people;
    b.day = [0, 1, 2, 3, 4, 5, 6].indexOf(Number(s.day)) > -1 ? Number(s.day) : b.day;
    b.hour = Number(s.hour) >= 6 && Number(s.hour) <= 22 ? Math.floor(Number(s.hour)) : b.hour;
    b.quick = list(s.quick, 30); b.deep = list(s.deep, 30); b.perks = list(s.perks, 12);
    b.ready = true;
  }
  return b;
}
function newBin_() {
  return { ready: false, people: [], day: 4, hour: 18, quick: [], deep: [], perks: [], items: {}, done: { paid: 0, rescued: 0, given: 0 } };
}

/* ---------- MORNINGS ---------- */

/** Applies a family's Mornings changes in order and sends back the latest board. */
function apiMorning_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  var b = parse_(f.row[F.morn], null) || newMorning_(), ops = Array.isArray(q.ops) ? q.ops.slice(0, 200) : [];
  ops.forEach(function (o) { applyMorning_(b, o, text_); });
  if (ops.length) {
    var out = JSON.stringify(b);
    if (out.length > 45000) return { ok: false, error: 'That is too much to save.' };
    f.row[F.morn] = out;
    f.row[F.active] = new Date();
    saveFamily_(f);
  }
  return { ok: true, morning: b };
}

function applyMorning_(b, o, clean) {
  // b is one family's Mornings board, o is one change. The website and the Sheet both run this same code.
  var id = /^[a-z0-9]{1,12}$/, time = /^([01]\d|2[0-3]):[0-5]\d$/;
  if (!o || typeof o !== 'object') return b;
  if (o.t === 'tick' && /^\d{4}-\d\d-\d\d$/.test(o.d) && id.test(o.p) && (o.k === 'n' || o.k === 's') && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].indexOf(Number(o.i)) > -1) {
    var day = Object.prototype.hasOwnProperty.call(b.done, o.d) ? b.done[o.d] : (b.done[o.d] = {});
    var mine = Object.prototype.hasOwnProperty.call(day, o.p) ? day[o.p] : (day[o.p] = { n: 0, s: 0 });
    mine[o.k] = o.on ? mine[o.k] | (1 << o.i) : mine[o.k] & ~(1 << o.i);
    Object.keys(b.done).sort().slice(0, -14).forEach(function (d) { delete b.done[d]; }); // keeps the last 14 days
  } else if (o.t === 'set' && o.set && typeof o.set === 'object') {
    var s = o.set, num = function (v, lo, hi, alt) { v = Math.round(Number(v)); return v >= lo && v <= hi ? v : alt; };
    var people = (Array.isArray(s.people) ? s.people : []).slice(0, 12).filter(function (p) { return p && id.test(p.id); })
      .map(function (p) { return { id: p.id, name: clean(p.name, 24) || 'Someone', color: Math.abs(Number(p.color) || 0) % 8, leave: time.test(p.leave) ? p.leave : '07:45', extra: num(p.extra, 0, 60, 0) }; });
    var steps = (Array.isArray(s.steps) ? s.steps : []).slice(0, 10).map(function (x) { return { n: clean(x && x.n, 40), m: num(x && x.m, 1, 90, 10) }; }).filter(function (x) { return x.n; });
    var night = (Array.isArray(s.night) ? s.night : []).slice(0, 10).map(function (x) { return clean(x, 40); }).filter(String);
    if (people.length) b.people = people;
    if (steps.length) b.steps = steps;
    if (night.length) b.night = night;
    b.buffer = num(s.buffer, 0, 30, b.buffer);
    var days = (Array.isArray(s.days) ? s.days : []).map(Number).filter(function (d, i, a) { return d >= 0 && d <= 6 && d % 1 === 0 && a.indexOf(d) === i; });
    if (days.length) b.days = days.sort();
    b.ready = true;
  }
  return b;
}
function newMorning_() {
  return { ready: false, people: [], steps: [], night: [], buffer: 5, days: [0, 1, 2, 3, 4], done: {} };
}

/* ---------- FAMILY LOGINS ---------- */

/** A new family makes a login on the website. Their plan is saved to their own board. */
function apiSignup_(q) {
  var bad = loginProblem_(q.email, q.password);
  if (bad) return { ok: false, error: bad };
  if (findLogin_(q.email)) return { ok: false, error: 'That email already has a login. Choose Log in instead.' };
  var made = apiCreate_(q);
  if (!made.ok) return made;
  var f = findFamily_(made.code);
  setLogin_(f, q.email, q.password);
  return state_(f);
}

function apiLogin_(q) {
  var email = email_(q.email), wrong = { ok: false, error: 'That email and password do not match. Check both and try again.' };
  var key = 'login_' + hash_(email);
  if (!allow_(key, 10, 900)) return { ok: false, error: 'Too many tries. Wait 15 minutes, then try again.' };
  if (!allow_('login_all', 600, 900)) return { ok: false, error: 'Busy right now. Try again in 15 minutes.' };
  var f = findLogin_(email), good = passwordOk_(f, q.password);
  if (!good) return wrong;
  CacheService.getScriptCache().remove('n_' + key);
  return state_(f);
}

/** Adds a login to a board opened from a private link, or changes the email or password of one that has it. */
function apiSetLogin_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  var bad = loginProblem_(q.email, q.password);
  if (bad) return { ok: false, error: bad };
  if (f.row[F.login]) {
    if (!allow_('change_' + f.code, 10, 900)) return { ok: false, error: 'Too many tries. Wait 15 minutes, then try again.' };
    if (!passwordOk_(f, q.current)) return { ok: false, error: 'The current password is not right. Check it and try again.' };
  }
  var other = findLogin_(q.email);
  if (other && other.code !== f.code) return { ok: false, error: 'That email already has a login for another board.' };
  setLogin_(f, q.email, q.password);
  return state_(f);
}

/** Menu: click a family's row on the Families tab first. */
function resetFamilyPassword() {
  var ss = book_(), sh = ss.getActiveSheet(), row = sh.getActiveRange() ? sh.getActiveRange().getRow() : 0;
  var f = sh.getName() === T.fam && row > 1 ? findFamily_(sh.getRange(row, 1).getValue()) : null;
  if (!f || !f.row[F.login]) { ss.toast('Open the Families tab and click in the row of a family that has a login email.', SITE_NAME, 10); return; }
  var temp = 'laundry-' + digits_(8);
  setLogin_(f, f.row[F.login], temp);
  CacheService.getScriptCache().remove('n_login_' + hash_(f.row[F.login]));
  ss.toast('New password for ' + f.row[F.login] + ':   ' + temp + '   Write it down now. It is not saved anywhere.', 'Password reset', -1);
}

function email_(s) { return String(s || '').trim().toLowerCase(); }
function loginProblem_(email, password) {
  email = email_(email);
  if (email.length > 120 || !/^[a-z0-9][^\s@,;<>"']*@[^\s@,;<>"']+\.[a-z]{2,}$/.test(email)) return 'Check the email address and try again.';
  if (typeof password !== 'string' || password.length < 8) return 'Use a password with at least 8 characters.';
  return password.length > 100 ? 'Use a password with 100 characters or fewer.' : '';
}
function findLogin_(email) {
  email = email_(email);
  var sh = book_().getSheetByName(T.fam), last = sh.getLastRow();
  if (!email || last < 2) return null;
  var list = sh.getRange(2, F.login + 1, last - 1, 1).getValues();
  for (var i = 0; i < list.length; i++) if (email_(list[i][0]) === email) return findFamily_(sh.getRange(i + 2, 1).getValue());
  return null;
}
function setLogin_(f, email, password) {
  f.row[F.login] = email_(email);
  f.row[F.salt] = 's' + Utilities.getUuid().replace(/-/g, '');
  f.row[F.hash] = scramble_(password, f.row[F.salt]);
  saveFamily_(f);
}
function passwordOk_(f, password) {
  // Does the same work when there is no such family, so a guesser learns nothing from the timing.
  var got = scramble_(String(password || '').slice(0, 100), f && f.row[F.salt] ? String(f.row[F.salt]) : 'none');
  return !!(f && f.row[F.hash]) && got === String(f.row[F.hash]);
}
/** One-way scramble. The extra secret lives in the script, not in the Sheet. */
function scramble_(password, salt) {
  var props = PropertiesService.getScriptProperties(), secret = props.getProperty('secret');
  if (!secret) { secret = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('secret', secret); }
  var h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(password, secret + salt, Utilities.Charset.UTF_8));
  for (var i = 0; i < 200; i++) h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(h, secret + salt));
  return 'h:' + h;
}

function addFamily_(plan, ticks) {
  tidy_();
  var sh = book_().getSheetByName(T.fam), code;
  do { code = newCode_(); } while (findFamily_(code));
  var now = new Date(), row = [];
  row[F.code] = code; row[F.created] = now; row[F.active] = now; row[F.baskets] = plan.baskets.length;
  row[F.loads] = countDone_(ticks); row[F.rev] = 1; row[F.plan] = JSON.stringify(plan); row[F.ticks] = JSON.stringify(ticks);
  row[F.email] = ''; row[F.status] = 'off'; row[F.hour] = ''; row[F.tz] = ''; row[F.sent] = '';
  row[F.stop] = 'k' + Utilities.getUuid().replace(/-/g, '');
  row[F.login] = ''; row[F.salt] = ''; row[F.hash] = ''; row[F.bin] = ''; row[F.morn] = '';
  sh.appendRow(row);
  log_('new family', plan.baskets.length + ' baskets');
  return findFamily_(code);
}

function apiSync_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  var ticks = parse_(f.row[F.ticks], {}), conflict = false;
  (Array.isArray(q.ops) ? q.ops.slice(0, 300) : []).forEach(function (o) {
    if (!o || !/^\d{4}-\d\d-\d\d$/.test(o.date) || !/^[a-z0-9]{1,12}$/.test(o.id)) return;
    var bit = Number(o.step);
    if ([0, 1, 2, 3].indexOf(bit) < 0) return;
    var day = ticks[o.date] || (ticks[o.date] = {}), before = day[o.id] || 0;
    var after = o.on ? before | (1 << bit) : before & ~(1 << bit);
    day[o.id] = after;
    if (after === 15 && before !== 15) { f.row[F.loads] = Number(f.row[F.loads] || 0) + 1; log_('load finished', ''); }
  });
  f.row[F.ticks] = JSON.stringify(cleanTicks_(ticks));
  if (q.plan) {
    if (Number(q.rev) === Number(f.row[F.rev])) {
      var plan = cleanPlan_(q.plan);
      f.row[F.plan] = JSON.stringify(plan);
      f.row[F.baskets] = plan.baskets.length;
      f.row[F.rev] = Number(f.row[F.rev]) + 1;
    } else conflict = true;
  }
  f.row[F.active] = new Date();
  saveFamily_(f);
  var s = state_(f);
  s.conflict = conflict;
  return s;
}

function apiConfirm_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  var cache = CacheService.getScriptCache(), saved = parse_(cache.get('pin_' + f.code), null);
  if (!saved) return { ok: false, error: 'That code has run out. Send a new one.' };
  if (!allow_('try_' + f.code, 8, 1800)) { cache.remove('pin_' + f.code); return { ok: false, error: 'Too many tries. Send a new code in 30 minutes.' }; }
  if (String(q.pin || '').trim() !== saved.pin) return { ok: false, error: 'That code does not match. Check the email and try again.' };
  cache.remove('pin_' + f.code);
  f.row[F.email] = saved.email; f.row[F.status] = 'on'; f.row[F.hour] = saved.hour; f.row[F.tz] = saved.tz; f.row[F.sent] = '';
  saveFamily_(f);
  return state_(f);
}

/** Turns reminders off, from the website (family code) or from the link in an email (stop key). */
function apiStop_(q) {
  var f = q.key ? findFamily_(q.key, F.stop) : findFamily_(q.code);
  if (!f) return { ok: false, error: 'Those reminders are already gone.' };
  f.row[F.email] = ''; f.row[F.status] = 'off'; f.row[F.hour] = ''; f.row[F.sent] = '';
  saveFamily_(f);
  return q.key ? { ok: true } : state_(f);
}

function apiDelete_(q) {
  var f = findFamily_(q.code);
  if (!f) return missing_();
  book_().getSheetByName(T.fam).deleteRow(f.at);
  return { ok: true };
}

function state_(f) {
  return {
    ok: true, code: f.code, rev: Number(f.row[F.rev]), plan: parse_(f.row[F.plan], { baskets: [] }), ticks: parse_(f.row[F.ticks], {}), login: mask_(f.row[F.login]),
    reminder: { on: f.row[F.status] === 'on', email: mask_(f.row[F.email]), hour: Number(f.row[F.hour]) || 0, ready: remindersReady_() }
  };
}

function missing_() {
  Utilities.sleep(400);
  return { ok: false, missing: true, error: 'No family board has that code. Check it and try again.' };
}

function findFamily_(value, col) {
  value = String(value || '').trim();
  if (!col) value = value.toUpperCase();
  if (!/^[A-Za-z0-9-]{8,40}$/.test(value)) return null;
  var sh = book_().getSheetByName(T.fam), last = sh.getLastRow();
  if (last < 2) return null;
  var hit = sh.getRange(2, (col || 0) + 1, last - 1, 1).createTextFinder(value).matchEntireCell(true).findNext();
  if (!hit) return null;
  var row = sh.getRange(hit.getRow(), 1, 1, FAM_HEAD.length).getValues()[0];
  return { at: hit.getRow(), code: String(row[F.code]), row: row };
}

function saveFamily_(f) {
  book_().getSheetByName(T.fam).getRange(f.at, 1, 1, FAM_HEAD.length).setValues([f.row]);
}

function readProducts_() {
  var cache = CacheService.getScriptCache(), hit = cache.get('products');
  if (hit) return JSON.parse(hit);
  var sh = book_().getSheetByName(T.prod), last = sh ? sh.getLastRow() : 0;
  if (last < 5) return [];
  var list = sh.getRange(5, 2, last - 4, 8).getValues().filter(function (r) { return r[0] === true && r[3]; }).map(function (r) {
    return { group: r[1] === 'Surprise' ? 'Surprise' : 'Start', id: text_(r[2], 20), name: text_(r[3], 80), why: text_(r[4], 260), qty: text_(r[5], 40), search: text_(r[6], 120) || text_(r[3], 80), link: text_(r[7], 500) };
  });
  var out = JSON.stringify(list);
  if (out.length < 90000) cache.put('products', out, 600);
  return list;
}

/** Keeps the Activity tab from growing forever. */
function tidy_() {
  var sh = book_().getSheetByName(T.act), keep = 20000, extra = sh.getLastRow() - 1 - keep;
  if (extra > 0) sh.deleteRows(2, extra);
}

/* ---------- TEST ---------- */

function testEverything() {
  var ss = book_(), out = [];
  function check(name, fn) {
    var r;
    try { r = fn(); } catch (err) { r = 'Problem: ' + err.message; }
    out.push([r === true ? 'OK' : 'FIX', name, r === true ? '' : String(r)]);
  }
  check('All 11 tabs are here', function () {
    var gone = Object.keys(T).map(function (k) { return T[k]; }).filter(function (n) { return !ss.getSheetByName(n); });
    return gone.length ? 'Missing: ' + gone.join(', ') + '. Run Set up everything.' : true;
  });
  check('Products are ready for the website', function () { CacheService.getScriptCache().remove('products'); return readProducts_().length ? true : 'Tick Show on at least one product.'; });
  check('A family can save, check off a load and delete', function () {
    var a = addFamily_(cleanPlan_({ baskets: [{ id: 'test', name: 'Test', kind: 'kid', days: [0] }] }), {});
    var ops = [0, 1, 2, 3].map(function (s) { return { date: Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd'), id: 'test', step: s, on: true }; });
    var b = handle_({ action: 'sync', code: a.code, ops: ops });
    var d = handle_({ action: 'delete', code: a.code });
    return b.ok && d.ok && countDone_(b.ticks) === 1 ? true : 'Saving did not work. Run Set up everything, then test again.';
  });
  check('Website address is filled in', function () { return siteUrl_() ? true : 'Type it on the Settings tab. Family links need it.'; });
  if (typeof checkReminders_ === 'function') check('Email reminders are on', checkReminders_);
  var sh = ss.getSheetByName(T.start);
  if (!sh) { ss.toast('Run Set up everything first.', SITE_NAME, 8); return; }
  sh.getRange(17, 2, 12, 3).clearContent();
  sh.getRange(17, 2, out.length, 3).setValues(out).setFontColor(C.ink).setWrap(true);
  out.forEach(function (r, i) { sh.getRange(17 + i, 2).setFontWeight('bold').setHorizontalAlignment('center').setBackground(r[0] === 'OK' ? C.green : '#FFD9D6'); });
  ss.setActiveSheet(sh);
  ss.toast(out.every(function (r) { return r[0] === 'OK'; }) ? 'Everything works.' : 'Some things need fixing. See Start Here.', SITE_NAME, 8);
}

/* ---------- SMALL HELPERS ---------- */

function cleanPlan_(p) {
  p = p || {};
  return {
    title: text_(p.title, 40),
    baskets: (Array.isArray(p.baskets) ? p.baskets : []).slice(0, 12).map(function (b, i) {
      return {
        id: /^[a-z0-9]{1,12}$/.test(b.id) ? b.id : 'b' + i,
        name: text_(b.name, 24) || 'Basket ' + (i + 1),
        kind: ['kid', 'teen', 'adult', 'linens'].indexOf(b.kind) > -1 ? b.kind : 'kid',
        days: dayList_(b.days), sock: text_(b.sock, 12), hang: text_(b.hang, 60)
      };
    }),
    washDays: dayList_(p.washDays), setup: flags_(p.setup), have: flags_(p.have)
  };
}
function dayList_(a) {
  return (Array.isArray(a) ? a : []).map(Number).filter(function (d, i, all) { return d >= 0 && d <= 6 && d % 1 === 0 && all.indexOf(d) === i; });
}
function flags_(a) {
  return (Array.isArray(a) ? a : []).slice(0, 80).map(function (s) { return text_(s, 80); });
}
/** Keeps the last 10 weeks of check marks. */
function cleanTicks_(t) {
  var out = {}, cut = Utilities.formatDate(new Date(Date.now() - 70 * 864e5), 'GMT', 'yyyy-MM-dd');
  var end = Utilities.formatDate(new Date(Date.now() + 9 * 864e5), 'GMT', 'yyyy-MM-dd');
  Object.keys(t || {}).forEach(function (d) {
    if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < cut || d > end) return;
    Object.keys(t[d] || {}).slice(0, 30).forEach(function (id) {
      var v = Number(t[d][id]) & 15;
      if (v && /^[a-z0-9]{1,12}$/.test(id)) (out[d] = out[d] || {})[id] = v;
    });
  });
  return out;
}
function countDone_(t) {
  return Object.keys(t).reduce(function (n, d) { return n + Object.keys(t[d]).filter(function (id) { return t[d][id] === 15; }).length; }, 0);
}
/** Trims text and stops it from ever being read as a spreadsheet formula. */
function text_(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').replace(/^[\s=+\-@]+/, '').trim().slice(0, max);
}
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function parse_(s, fallback) { try { return JSON.parse(s) || fallback; } catch (e) { return fallback; } }
function log_(what, detail) { book_().getSheetByName(T.act).appendRow([new Date(), what, detail]); }
function allow_(key, max, seconds) {
  var c = CacheService.getScriptCache(), n = Number(c.get('n_' + key) || 0);
  if (n >= max) return false;
  c.put('n_' + key, String(n + 1), seconds);
  return true;
}
function bytes_() { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid()).map(function (b) { return b & 255; }); }
function newCode_() {
  var abc = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', b = bytes_(), s = '';
  for (var i = 0; i < 8; i++) s += abc[b[i] % abc.length];
  return 'SOCK-' + s.slice(0, 4) + '-' + s.slice(4);
}
function digits_(n) { return bytes_().slice(0, n).map(function (b) { return b % 10; }).join(''); }
function hash_(s) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s)).slice(0, 20); }
function mask_(e) { e = String(e || ''); return e ? e.charAt(0) + '***' + e.slice(e.indexOf('@')) : ''; }
function zone_(tz) {
  tz = String(tz || '');
  return /^[A-Za-z]+(\/[A-Za-z0-9_+\-]+){1,2}$/.test(tz) ? tz : TIME_ZONE;
}
function setting_(row) { var sh = book_().getSheetByName(T.set); return sh ? sh.getRange(row, 3).getValue() : ''; }
function siteUrl_() {
  var u = String(setting_(5)).trim();
  if (!/^https:\/\/[^\s"<>]+$/.test(u)) return '';
  return u.split(/[?#]/)[0].replace(/\/?$/, '/').replace(/\.html\/$/, '.html');
}
function canCreate_() { return String(setting_(8)).toLowerCase() !== 'off'; }
function remindersReady_() { return typeof apiRemind_ === 'function' && !!siteUrl_() && String(setting_(6)).toLowerCase() !== 'off'; }

