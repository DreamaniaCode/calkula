import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { FontSet, POPPINS_FONTS, getFonts } from '../theme/typography';
import { Language, TRANSLATIONS, TranslationKey } from './translations';

const LANG_STORAGE_KEY = 'calkula_language_v1';

interface LanguageContextValue {
  lang: Language;
  isRTL: boolean;
  fonts: FontSet;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'fr',
  isRTL: false,
  fonts: POPPINS_FONTS,
  setLang: () => {},
  t: (key) => TRANSLATIONS.fr[key],
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('fr');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(LANG_STORAGE_KEY)
      .then((saved) => {
        if (!mounted) return;
        if (saved === 'fr' || saved === 'ar') {
          setLangState(saved);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    AsyncStorage.setItem(LANG_STORAGE_KEY, next).catch(() => {});
  };

  const t = (key: TranslationKey): string => {
    return TRANSLATIONS[lang][key] ?? TRANSLATIONS.fr[key];
  };

  const fonts = getFonts(lang);

  return (
    <LanguageContext.Provider
      value={{
        lang,
        isRTL: lang === 'ar',
        fonts,
        setLang,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
