import type { I18N_CONFIG } from "./config";

import enCommon from "./locales/en/common.json";
import enAuth from "./locales/en/auth.json";
import enHome from "./locales/en/home.json";
import enErrors from "./locales/en/errors.json";
import enChat from "./locales/en/chat.json";
import enShopping from "./locales/en/shopping.json";

// Type-safe namespace resources
export interface I18nResources {
    common: typeof enCommon;
    auth: typeof enAuth;
    home: typeof enHome;
    errors: typeof enErrors;
    chat: typeof enChat;
    shopping: typeof enShopping;
}

// Augment i18next types for type-safe translations
declare module "i18next" {
    interface CustomTypeOptions {
        defaultNS: typeof I18N_CONFIG.defaultNamespace;
        resources: I18nResources;
    }
}

// Helper types for translation keys
export type TranslationKey<NS extends keyof I18nResources> = keyof I18nResources[NS];

export type NestedTranslationKey<NS extends keyof I18nResources> =
    I18nResources[NS] extends Record<string, unknown>
        ? {
              [K in keyof I18nResources[NS]]: I18nResources[NS][K] extends Record<string, unknown>
                  ? `${K & string}.${keyof I18nResources[NS][K] & string}`
                  : K;
          }[keyof I18nResources[NS]]
        : never;
