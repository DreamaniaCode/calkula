export interface FontSet {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
  extrabold: string;
}

export const POPPINS_FONTS: FontSet = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
  extrabold: 'Poppins_800ExtraBold',
};

export const CAIRO_FONTS: FontSet = {
  regular: 'Cairo_400Regular',
  medium: 'Cairo_500Medium',
  semibold: 'Cairo_600SemiBold',
  bold: 'Cairo_700Bold',
  extrabold: 'Cairo_800ExtraBold',
};

export const FONTS = POPPINS_FONTS;

export function getFonts(lang: 'fr' | 'ar'): FontSet {
  return lang === 'ar' ? CAIRO_FONTS : POPPINS_FONTS;
}
