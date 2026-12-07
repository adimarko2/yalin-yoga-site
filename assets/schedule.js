/* מקור אחד לכל הלו"ז, המחירים ופרטי הקשר: האתר וגרפיקת הלו"ז קוראים מכאן.
   day: 0 = ראשון ... 6 = שבת. לפי ההודעה של ילין מ-6.12.2026. */
window.YALIN = {
  brand: "יוגה עם ילין",
  name: "ילין",
  phone: "050-8145029",
  whatsapp: "972508145029",
  instagram: "yalin_sh77",
  /* קישור התשלום. כשיהיה עמוד תשלום עם Apple Pay וקבלה אוטומטית, מחליפים רק את שתי השורות האלה */
  payLink: "https://links.payboxapp.com/0SMSisBzX7b",
  payName: "פייבוקס",
  area: "באר שבע",
  duration: "שעה ו-20 דקות",
  maxPeople: 10,
  cancelHours: 12,
  days: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
  short: ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"],
  classes: [
    { day: 0, time: "08:00", style: "אשטנגה ויניאסה" },
    { day: 0, time: "11:00", style: "אשטנגה ויניאסה" },
    { day: 1, time: "08:00", style: "אשטנגה ויניאסה" },
    { day: 2, time: "09:00", style: "אשטנגה ויניאסה" },
    { day: 2, time: "19:00", style: "אשטנגה ויניאסה" },
    { day: 3, time: "09:00", style: "אשטנגה ויניאסה" },
    { day: 4, time: "08:00", style: "אשטנגה ויניאסה" },
    { day: 4, time: "11:00", style: "אשטנגה ויניאסה" },
    { day: 5, time: "09:00", style: "אשטנגה דינמית" }
  ],
  onDemandDays: [6],
  introCount: 3,
  introPrice: 30,
  singlePrice: 50,
  prices: [
    { title: "3 השיעורים הראשונים", price: 30, unit: "לשיעור", note: "להכיר בלי להתחייב" },
    { title: "שיעור בודד", price: 50, unit: "לשיעור", note: "מהשיעור הרביעי, או כניסה חד-פעמית" },
    { title: "מנוי 5 שיעורים", price: 225, unit: "לחודש", note: "45 ₪ לשיעור" },
    { title: "מנוי 10 שיעורים", price: 400, unit: "לחודש", note: "40 ₪ לשיעור", best: true }
  ]
};
