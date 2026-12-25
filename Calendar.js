// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-brown; icon-glyph: sf:wand.and.stars;
// 2027 Nepali Self-Healing Calendar — 好日曆 Style iPhone Widget (Scriptable)
// Works best as a Medium or Large Home Screen Widget.

const DATA_URL = "https://your-name.github.io/shree-2027/quotes.json";
const WEB_APP_URL = "https://your-name.github.io/shree-2027/index.html";

// Offline cache path in iCloud/local Scriptable directory
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), "shree_2027_quotes_cache.json");

async function loadQuotes() {
  try {
    const req = new Request(DATA_URL);
    req.timeoutInterval = 8;
    const data = await req.loadJSON();
    if (Array.isArray(data) && data.length > 0) {
      fm.writeString(cachePath, JSON.stringify(data));
      return data;
    }
  } catch (err) {
    // Fall back to cached file when offline
  }
  if (fm.fileExists(cachePath)) {
    return JSON.parse(fm.readString(cachePath));
  }
  return [];
}

function getTodayEntry(quotes) {
  const now = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const key = `${months[now.getMonth()]} ${now.getDate()}`;
  return quotes.find(q => q.date === key) || quotes[0];
}

function createWidget(entry) {
  const w = new ListWidget();
  w.url = WEB_APP_URL;

  const isBirthday = entry && entry.markerType === "GOLD FOIL / BIG DAY";
  const isHolidayOrWeekend = entry && (
    entry.weekday === "Sat" ||
    entry.weekday === "Sun" ||
    entry.markerType === "HK HOLIDAY" ||
    entry.markerType === "NEPAL HOLIDAY" ||
    entry.markerType === "HK & NEPAL HOLIDAY" ||
    entry.markerType === "PERSONAL / VALENTINE"
  );

  // 好日曆 Palette
  const bgPaper = isBirthday ? new Color("#FFFBF0") : new Color("#FBF8F3");
  const inkSumi = new Color("#2C2A29");
  const inkMuted = new Color("#7A746E");
  const accentRed = new Color("#B85042");
  const accentSage = new Color("#5B6E5C");
  const accentGold = new Color("#C59B27");
  const borderColor = isBirthday ? accentGold : new Color("#E5DDD3");

  w.backgroundColor = bgPaper;
  w.setPadding(14, 16, 14, 16);

  // Subtle top accent border (Gold for Oct 14, Cinnabar for holiday/weekend, Sage otherwise)
  const topBar = w.addStack();
  topBar.size = new Size(0, 3);
  topBar.backgroundColor = isBirthday ? accentGold : (isHolidayOrWeekend ? accentRed : accentSage);
  w.addSpacer(8);

  if (!entry) {
    const errTxt = w.addText("Add quotes.json URL in Scriptable");
    errTxt.font = Font.systemFont(13);
    errTxt.textColor = inkMuted;
    return w;
  }

  // Header row: Date + Weekday + Seal Badge
  const header = w.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const dateStr = `${entry.date} · ${entry.weekday}`.toUpperCase();
  const dateTxt = header.addText(dateStr);
  dateTxt.font = Font.semiboldSystemFont(12);
  dateTxt.textColor = isBirthday ? accentGold : (isHolidayOrWeekend ? accentRed : inkMuted);

  header.addSpacer();

  // Monthly theme or Day number
  const dayTxt = header.addText(`DAY ${entry.day}`);
  dayTxt.font = Font.mediumMonospacedSystemFont(10);
  dayTxt.textColor = inkMuted;

  w.addSpacer(4);

  // Holiday / Special Day badge (if any)
  const badgeLabel = isBirthday
    ? "★ श्रीको जन्मदिन · Shree's Birthday"
    : [entry.personalEn, entry.hkHolidayEn, entry.nepalHolidayEn].filter(Boolean).join(" · ");

  if (badgeLabel) {
    const badge = w.addStack();
    badge.layoutHorizontally();
    badge.setPadding(2, 6, 2, 6);
    badge.cornerRadius = 4;
    badge.backgroundColor = isBirthday ? new Color("#C59B27", 0.16) : new Color("#B85042", 0.12);
    const bTxt = badge.addText(badgeLabel);
    bTxt.font = Font.semiboldSystemFont(10);
    bTxt.textColor = isBirthday ? accentGold : accentRed;
    bTxt.lineLimit = 1;
    w.addSpacer(6);
  }

  // Nepali Quote (Hero)
  const npTxt = w.addText(entry.nepaliQuote);
  npTxt.font = Font.mediumSystemFont(config.widgetFamily === "large" ? 19 : 14);
  npTxt.textColor = inkSumi;
  npTxt.lineLimit = config.widgetFamily === "large" ? 6 : 3;

  w.addSpacer(6);

  // Thin divider line
  const divider = w.addStack();
  divider.size = new Size(0, 1);
  divider.backgroundColor = borderColor;
  w.addSpacer(6);

  // English Reference
  const enTxt = w.addText(entry.englishRef);
  enTxt.font = Font.italicSystemFont(config.widgetFamily === "large" ? 14 : 11);
  enTxt.textColor = inkMuted;
  enTxt.lineLimit = config.widgetFamily === "large" ? 5 : 2;

  w.addSpacer();

  // Footer: Monthly Theme
  const footer = w.addStack();
  footer.layoutHorizontally();
  footer.centerAlignContent();
  const themeTxt = footer.addText(entry.monthlyTheme);
  themeTxt.font = Font.systemFont(9);
  themeTxt.textColor = accentSage;
  themeTxt.lineLimit = 1;

  return w;
}

const quotes = await loadQuotes();
const today = getTodayEntry(quotes);
const widget = createWidget(today);

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();