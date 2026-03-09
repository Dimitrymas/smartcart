import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { I18N_CONFIG } from "./config";

// Import all locales statically for static export compatibility
import enCommon from "./locales/en/common.json";
import enAuth from "./locales/en/auth.json";
import enHome from "./locales/en/home.json";
import enErrors from "./locales/en/errors.json";
import enChat from "./locales/en/chat.json";
import enShopping from "./locales/en/shopping.json";
import ruCommon from "./locales/ru/common.json";
import ruAuth from "./locales/ru/auth.json";
import ruHome from "./locales/ru/home.json";
import ruErrors from "./locales/ru/errors.json";
import ruChat from "./locales/ru/chat.json";
import ruShopping from "./locales/ru/shopping.json";
import srCommon from "./locales/sr/common.json";
import srAuth from "./locales/sr/auth.json";
import srHome from "./locales/sr/home.json";
import srErrors from "./locales/sr/errors.json";
import srChat from "./locales/sr/chat.json";
import srShopping from "./locales/sr/shopping.json";

const resources = {
    en: {
        common: enCommon,
        auth: enAuth,
        home: enHome,
        errors: enErrors,
        chat: enChat,
        shopping: enShopping,
    },
    ru: {
        common: ruCommon,
        auth: ruAuth,
        home: ruHome,
        errors: ruErrors,
        chat: ruChat,
        shopping: ruShopping,
    },
    sr: {
        common: srCommon,
        auth: srAuth,
        home: srHome,
        errors: srErrors,
        chat: srChat,
        shopping: srShopping,
    },
};

i18n.use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: I18N_CONFIG.defaultLanguage,
        supportedLngs: [...I18N_CONFIG.supportedLanguages],
        defaultNS: I18N_CONFIG.defaultNamespace,
        ns: [...I18N_CONFIG.namespaces],

        detection: {
            order: ["localStorage", "navigator"],
            caches: ["localStorage"],
            lookupLocalStorage: I18N_CONFIG.storageKey,
        },

        interpolation: {
            escapeValue: false,
        },

        react: {
            useSuspense: false,
        },
    });

export default i18n;
