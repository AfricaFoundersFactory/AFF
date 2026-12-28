/** French non-breaking spaces: before ? ! : ; », after « and "article", inside amounts and before units. */
export function typo(text: string): string {
  return text
    .replace(/ ([?!:;»])/g, "\u00a0$1")
    .replace(/« /g, "«\u00a0")
    .replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0")
    .replace(/(\d) (?=(?:F|h|€|%|millions?|jours?|heures?|minutes?|mois)(?![\wé]))/g, "$1\u00a0")
    .replace(/(millions?|milliards?) (?=F(?!\w))/g, "$1\u00a0")
    .replace(/(articles?|n°) (?=\d)/g, "$1\u00a0");
}

/** The same text without its inline marks, for structured data and plain-text files. */
export function plain(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}
