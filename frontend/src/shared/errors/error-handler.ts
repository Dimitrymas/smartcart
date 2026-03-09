import { toast } from "sonner";
import i18n from "@/shared/i18n/client";
import { ErrorSeverity, ErrorCategory, ERROR_CONFIG, type ErrorInfo } from "./types";
import { reportError } from "./error-reporter";

/**
 * Get error configuration for a given error code
 */
function getErrorConfig(code: string) {
    return (
        ERROR_CONFIG[code] ?? {
            severity: ErrorSeverity.ERROR,
            category: ErrorCategory.UNKNOWN,
        }
    );
}

/**
 * Get translated error message from i18n
 */
function getTranslatedMessage(code: string): string {
    const key = `errors:${code}`;
    // Use type assertion for dynamic keys
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const translated = (i18n.t as any)(key) as string;

    // If translation not found, i18next returns the key
    if (translated === key) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return (i18n.t as any)("errors:unknown") as string;
    }

    return translated;
}

/**
 * Display toast based on error severity
 */
function showToast(info: ErrorInfo): void {
    const options = info.severity === ErrorSeverity.CRITICAL ? { duration: Infinity } : undefined;

    switch (info.severity) {
        case ErrorSeverity.INFO:
            toast.info(info.message, options);
            break;
        case ErrorSeverity.WARNING:
            toast.warning(info.message, options);
            break;
        case ErrorSeverity.ERROR:
            toast.error(info.message, options);
            break;
        case ErrorSeverity.CRITICAL:
            toast.error(info.message, options);
            break;
    }
}

/**
 * Process and classify an error
 */
export function classifyError(code: string, context?: Record<string, unknown>): ErrorInfo {
    const config = getErrorConfig(code);
    const message = getTranslatedMessage(code);

    return {
        code,
        message,
        severity: config.severity,
        category: config.category,
        requiresAction: config.requiresAction,
        context,
    };
}

/**
 * Handle a GraphQL error
 *
 * @param code - Error code from server
 * @param options - Additional options
 * @returns ErrorInfo for further processing
 */
export function handleError(
    code: string,
    options?: {
        /** Skip showing toast */
        silent?: boolean;
        /** Additional context data */
        context?: Record<string, unknown>;
        /** Override severity */
        severity?: ErrorSeverity;
    }
): ErrorInfo {
    const info = classifyError(code, options?.context);

    // Allow severity override
    if (options?.severity) {
        info.severity = options.severity;
    }

    // Report error for monitoring
    reportError(info);

    // Show toast unless silent
    if (!options?.silent) {
        showToast(info);
    }

    return info;
}

/**
 * Handle network error
 */
export function handleNetworkError(error?: Error): ErrorInfo {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const message = (i18n.t as any)("common:networkError") as string;
    const info: ErrorInfo = {
        code: "network_error",
        message,
        severity: ErrorSeverity.ERROR,
        category: ErrorCategory.NETWORK,
        context: error ? { originalError: error.message } : undefined,
    };

    reportError(info);
    toast.error(info.message);

    return info;
}

/**
 * Check if error code requires authentication action
 */
export function isAuthError(code: string): boolean {
    const config = ERROR_CONFIG[code];
    return config?.category === ErrorCategory.AUTH && !!config?.requiresAction;
}

/**
 * Check if error is a validation error
 */
export function isValidationError(code: string): boolean {
    const config = ERROR_CONFIG[code];
    return config?.category === ErrorCategory.VALIDATION;
}
