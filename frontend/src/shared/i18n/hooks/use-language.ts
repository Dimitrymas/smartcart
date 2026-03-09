"use client";

import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { I18N_CONFIG, type SupportedLanguage } from "../config";

interface UseLanguageReturn {
    /** Current language code */
    language: SupportedLanguage;
    /** All supported languages */
    supportedLanguages: readonly SupportedLanguage[];
    /** Change the current language */
    changeLanguage: (lang: SupportedLanguage) => Promise<void>;
    /** Check if a language is supported */
    isSupported: (lang: string) => lang is SupportedLanguage;
}

/**
 * Hook for managing the current language
 *
 * @example
 * const { language, changeLanguage, supportedLanguages } = useLanguage();
 *
 * return (
 *   <select value={language} onChange={(e) => changeLanguage(e.target.value)}>
 *     {supportedLanguages.map((lang) => (
 *       <option key={lang} value={lang}>{lang}</option>
 *     ))}
 *   </select>
 * );
 */
export function useLanguage(): UseLanguageReturn {
    const { i18n } = useTranslation();

    const changeLanguage = useCallback(
        async (lang: SupportedLanguage) => {
            await i18n.changeLanguage(lang);
        },
        [i18n]
    );

    const isSupported = useCallback((lang: string): lang is SupportedLanguage => {
        return I18N_CONFIG.supportedLanguages.includes(lang as SupportedLanguage);
    }, []);

    return {
        language: (i18n.language as SupportedLanguage) || I18N_CONFIG.defaultLanguage,
        supportedLanguages: I18N_CONFIG.supportedLanguages,
        changeLanguage,
        isSupported,
    };
}
