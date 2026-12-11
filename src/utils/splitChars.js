/**
 * Splits an element's text into word-wrapped character spans for masked GSAP reveals.
 * Safe against HTML injection (uses textContent & createElement) and idempotent.
 */
export function splitToChars(el) {
  if (typeof document === 'undefined' || !el) return []
  const rawText = (el.dataset.rawText || el.textContent || '').trim()
  if (!rawText) return []
  el.dataset.rawText = rawText

  const words = rawText.split(/\s+/)
  el.textContent = ''

  words.forEach((word, wIdx) => {
    const wordSpan = document.createElement('span')
    wordSpan.className = 'reveal-word'

    for (const ch of word) {
      const charSpan = document.createElement('span')
      charSpan.className = 'reveal-char'
      charSpan.textContent = ch
      wordSpan.appendChild(charSpan)
    }

    el.appendChild(wordSpan)
    if (wIdx < words.length - 1) {
      const spaceSpan = document.createElement('span')
      spaceSpan.className = 'reveal-space'
      spaceSpan.textContent = '\u00A0'
      el.appendChild(spaceSpan)
    }
  })

  return Array.from(el.querySelectorAll('.reveal-char'))
}
