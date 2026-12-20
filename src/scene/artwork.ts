export const ICONS = {
  search:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  heart:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 12a8 8 0 1 1 3 6.2L4 20l1-3.5A8 8 0 0 1 4 12Z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
  bookmark:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 4h12v17l-6-4.5L6 21z"/></svg>',
} as const

export type IconName = keyof typeof ICONS

const dress = (color: string, background: string): string =>
  `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice"><rect width="800" height="1000" fill="${background}"/><ellipse cx="400" cy="815" rx="230" ry="28" opacity=".12"/><path d="M345 190Q400 215 455 190L478 320Q445 345 470 372L605 790Q400 830 195 790L330 372Q355 345 322 320Z" fill="${color}"/><path d="M330 372Q400 395 470 372Q445 345 478 320Q400 345 322 320Q355 345 330 372Z" fill="#000" opacity=".12"/></svg>`

const shirt = (color: string, background: string): string =>
  `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice"><rect width="800" height="1000" fill="${background}"/><ellipse cx="400" cy="800" rx="220" ry="26" opacity=".12"/><path d="M285 245L362 205Q400 236 438 205L515 245L615 335L566 412L522 378L522 770Q400 792 278 770L278 378L234 412L185 335Z" fill="${color}"/><path d="M362 205L400 300L438 205Q400 236 362 205Z" fill="#000" opacity=".1"/><line x1="400" y1="300" x2="400" y2="780" stroke="#000" stroke-opacity=".12" stroke-width="4"/></svg>`

const bottle = (color: string, background: string): string =>
  `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice"><rect width="800" height="1000" fill="${background}"/><ellipse cx="400" cy="790" rx="170" ry="20" opacity=".12"/><rect x="335" y="270" width="130" height="120" rx="14" fill="#c8a15a"/><rect x="372" y="388" width="56" height="62" fill="#e8e1d4"/><rect x="270" y="440" width="260" height="345" rx="38" fill="${color}"/><rect x="320" y="560" width="160" height="90" rx="6" fill="#fbf8f2"/></svg>`

const vase = (color: string, background: string): string =>
  `<svg viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice"><rect width="800" height="1000" fill="${background}"/><ellipse cx="400" cy="800" rx="150" ry="18" opacity=".12"/><path d="M350 250L450 250L440 330Q560 420 540 600Q525 760 470 790L330 790Q275 760 260 600Q240 420 360 330Z" fill="${color}"/><path d="M400 250Q380 150 330 110M400 250Q430 140 490 120" stroke="#5c6b4e" stroke-width="6" fill="none"/></svg>`

export const dunes = (): string =>
  `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice"><rect width="800" height="600" fill="#f3b07a"/><circle cx="560" cy="170" r="80" fill="#fde6c3"/><path d="M0 330Q240 270 440 330T800 300V600H0Z" fill="#d97b45"/><path d="M0 410Q320 350 560 410T800 390V600H0Z" fill="#c2643a"/><path d="M0 490Q280 440 480 490T800 480V600H0Z" fill="#a24f2c"/></svg>`

export interface Product {
  name: string
  price: string
  art: string
}

export const PRODUCTS: readonly Product[] = [
  { name: 'Sahel linen dress', price: 'AED 420', art: dress('#b5532c', '#f4e8de') },
  { name: 'Corniche linen shirt', price: 'AED 310', art: shirt('#e0d3bf', '#f3ede3') },
  { name: 'Amber eau de parfum', price: 'AED 395', art: bottle('#d89a3c', '#f7efe2') },
  { name: 'Hajar clay vase', price: 'AED 210', art: vase('#c7845e', '#f4ece3') },
]
