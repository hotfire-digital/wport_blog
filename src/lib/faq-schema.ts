/**
 * 從文章 Markdown 抓出 Q&A，產生 schema.org FAQPage 結構化資料。
 *
 * 只認這個寫法（問題粗體、以 Q＋數字開頭，下一行接回答）：
 *
 *   **Q1. 問題？**\
 *   回答第一段……
 *
 * 回答取到下一題（**Q）或下一個標題為止，中間的清單、多段文字都算回答。文章沒有這種 Q&A 就回傳 null，不輸出 FAQPage。
 */

const QA_PATTERN = /^\*\*Q\d+[.．、]\s*(.+?)\*\*\\?\s*\n([\s\S]+?)(?=\n\s*\n(?:\*\*Q\d|#)|\n\s*\n\s*$|$(?![\s\S]))/gm;

function toPlainText(markdown: string): string {
  return markdown
    .replace(/<(figure|details)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .replace(/\\\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFaq(body: string | undefined): { question: string; answer: string }[] {
  if (!body) return [];
  const items: { question: string; answer: string }[] = [];
  for (const match of body.matchAll(QA_PATTERN)) {
    const question = toPlainText(match[1]);
    const answer = toPlainText(match[2]);
    if (question && answer) items.push({ question, answer });
  }
  return items;
}

export function faqJsonLd(body: string | undefined, inLanguage: string): string | null {
  const items = extractFaq(body);
  if (items.length < 2) return null;
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage,
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  });
}
