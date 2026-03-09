"use client";

import { useTranslation as useI18nextTranslation } from "react-i18next";
import type { Namespace } from "../config";

/**
 * Type-safe translation hook
 *
 * @example
 * // Single namespace
 * const { t } = useAppTranslation("auth");
 * t("login.title"); // Type-safe key
 *
 * @example
 * // Multiple namespaces
 * const { t } = useAppTranslation(["auth", "common"]);
 * t("auth:login.title");
 * t("common:save");
 */
export function useAppTranslation<NS extends Namespace | Namespace[]>(namespace?: NS) {
    return useI18nextTranslation(namespace);
}

// Re-export the original hook for advanced use cases
export { useTranslation } from "react-i18next";
