export const I18N_CONFIG = {
    defaultLanguage: "sr",
    supportedLanguages: ["en", "ru", "sr"] as const,
    namespaces: ["common", "auth", "home", "errors", "chat", "shopping"] as const,
    defaultNamespace: "common",
    storageKey: "app-language",
} as const;

export type SupportedLanguage = (typeof I18N_CONFIG.supportedLanguages)[number];
export type Namespace = (typeof I18N_CONFIG.namespaces)[number];
