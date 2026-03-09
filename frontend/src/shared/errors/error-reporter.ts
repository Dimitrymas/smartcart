import { ErrorSeverity, type ErrorInfo } from "./types";

/**
 * Report error to monitoring service
 *
 * In production, this would send to Sentry, DataDog, etc.
 * Currently just logs to console in development.
 */
export function reportError(info: ErrorInfo): void {
    // In development, log to console
    if (process.env.NODE_ENV === "development") {
        const logMethod = getConsoleMethod(info.severity);
        logMethod(`[Error] ${info.category}/${info.code}:`, {
            message: info.message,
            severity: info.severity,
            requiresAction: info.requiresAction,
            context: info.context,
        });
    }

    // TODO: In production, send to monitoring service
    // Example: Sentry.captureException(info);
}

/**
 * Get appropriate console method based on severity
 */
function getConsoleMethod(severity: ErrorSeverity): typeof console.log {
    switch (severity) {
        case ErrorSeverity.INFO:
            return console.info;
        case ErrorSeverity.WARNING:
            return console.warn;
        case ErrorSeverity.ERROR:
        case ErrorSeverity.CRITICAL:
            return console.error;
        default:
            return console.log;
    }
}

/**
 * Report a network error
 */
export function reportNetworkError(error: Error): void {
    if (process.env.NODE_ENV === "development") {
        console.error("[Network Error]:", error.message);
    }

    // TODO: Send to monitoring in production
}
