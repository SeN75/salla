/**
 * قراءة إعدادات واحة من twilight.json.
 * القائمة المنسدلة تصل نصاً أو مصفوفة [{ value }] حسب المصدر، فنقبل الاثنين.
 */
export function dropdownValue(raw: unknown): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (typeof first === 'string') return first;
  return (first as { value?: string } | undefined)?.value;
}

/** خطوط العناوين المتاحة في إعداد heading_font، ووزن كل منها في Google Fonts. */
export const HEADING_FONTS: Record<string, { family: string; weight: number }> = {
  Changa: { family: 'Changa', weight: 800 },
  'Noto Kufi Arabic': { family: 'Noto Kufi Arabic', weight: 800 },
  'Reem Kufi': { family: 'Reem Kufi', weight: 700 },
  'El Messiri': { family: 'El Messiri', weight: 700 },
  'IBM Plex Sans Arabic': { family: 'IBM Plex Sans Arabic', weight: 700 },
};

export function headingFont(raw: unknown) {
  return HEADING_FONTS[dropdownValue(raw) ?? ''] ?? HEADING_FONTS.Changa;
}

/** الحركة مفعّلة ما لم يطفئها التاجر صراحة. */
export function animationsEnabled(raw: unknown): boolean {
  return raw !== false && raw !== 0 && raw !== '0' && raw !== 'false';
}
