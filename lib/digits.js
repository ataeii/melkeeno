// Persian (۰-۹) and Arabic-Indic (٠-٩) digits -> ASCII. Number inputs reject
// the former in most browsers, so numeric fields are text inputs run through this.
export const toEnglishDigits = (s) =>
  String(s ?? '')
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[٬,،]/g, '')
    .replace(/[٫]/g, '.');
