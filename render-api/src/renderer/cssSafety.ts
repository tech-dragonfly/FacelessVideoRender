const SAFE_CSS_COLOR_PATTERN = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*(\d{1,3}%?\s*,\s*){2}\d{1,3}%?(\s*,\s*(0|1|0?\.\d+))?\s*\)|hsla?\(\s*\d{1,3}(deg)?\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(\s*,\s*(0|1|0?\.\d+))?\s*\)|transparent)$/;

export function isSafeCssColor(value: string): boolean {
  return SAFE_CSS_COLOR_PATTERN.test(value.trim());
}

export function assertSafeCssColor(value: string, fieldName: string): string {
  const trimmed = value.trim();
  if (!isSafeCssColor(trimmed)) {
    throw new Error(`${fieldName} must be a safe CSS color`);
  }
  return trimmed;
}
