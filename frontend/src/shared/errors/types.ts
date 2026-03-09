/**
 * Error severity levels determine how errors are displayed to users
 */
export enum ErrorSeverity {
    /** Informational - validation errors, user mistakes */
    INFO = "info",
    /** Warning - recoverable issues, temporary problems */
    WARNING = "warning",
    /** Error - operation failed, user action required */
    ERROR = "error",
    /** Critical - app-breaking, session ended */
    CRITICAL = "critical",
}

/**
 * Error categories for classification and routing
 */
export enum ErrorCategory {
    /** Authentication/authorization errors */
    AUTH = "auth",
    /** Validation errors (user input) */
    VALIDATION = "validation",
    /** Network connectivity issues */
    NETWORK = "network",
    /** Server errors (5xx) */
    SERVER = "server",
    /** Business logic errors */
    BUSINESS = "business",
    /** Unknown/unexpected errors */
    UNKNOWN = "unknown",
}

/**
 * Structured error information
 */
export interface ErrorInfo {
    /** Original error code from server */
    code: string;
    /** Human-readable message (translated) */
    message: string;
    /** Error severity level */
    severity: ErrorSeverity;
    /** Error category for routing */
    category: ErrorCategory;
    /** Whether error requires user action (e.g., re-login) */
    requiresAction?: boolean;
    /** Additional context data */
    context?: Record<string, unknown>;
}

/**
 * Map of error codes to their severity and category
 */
export interface ErrorConfig {
    severity: ErrorSeverity;
    category: ErrorCategory;
    requiresAction?: boolean;
}

/**
 * Error codes that require authentication action
 */
export const AUTH_ERROR_CODES = [
    "unauthorized",
    "invalid_refresh_token",
    "UNAUTHENTICATED",
] as const;

/**
 * Error codes classified as validation (user input issues)
 */
export const VALIDATION_ERROR_CODES = [
    "invalid_credentials",
    "invalid_input_data",
    "invalid_email",
    "password_too_short",
    "bio_too_long",
    "invalid_language_code",
    "too_many_languages",
    "event_start_time_in_past",
    "event_end_time_before_start",
    "max_participants_below_current",
] as const;

/**
 * Error codes classified as business logic errors
 */
export const BUSINESS_ERROR_CODES = [
    "email_already_exists",
    "event_not_found",
    "user_already_participant",
    "event_is_full",
    "user_not_event_host",
    "event_already_cancelled",
    "event_already_completed",
    "invalid_chat_type",
    "not_chat_member",
    "chat_not_found",
    "unauthorized_to_send",
    "direct_chat_requires_two_users",
    "message_not_found",
    "cannot_add_self_to_direct_chat",
    "unauthorized_to_delete",
    "profile_not_found",
    "onboarding_already_completed",
    "profile_not_onboarded",
] as const;

/**
 * Error codes classified as OAuth errors
 */
export const OAUTH_ERROR_CODES = ["google_auth_error", "invalid_oauth_state"] as const;

/**
 * Configuration map for all known error codes
 */
export const ERROR_CONFIG: Record<string, ErrorConfig> = {
    // Auth errors - critical, require re-login
    unauthorized: {
        severity: ErrorSeverity.CRITICAL,
        category: ErrorCategory.AUTH,
        requiresAction: true,
    },
    invalid_refresh_token: {
        severity: ErrorSeverity.CRITICAL,
        category: ErrorCategory.AUTH,
        requiresAction: true,
    },
    UNAUTHENTICATED: {
        severity: ErrorSeverity.CRITICAL,
        category: ErrorCategory.AUTH,
        requiresAction: true,
    },

    // Validation errors - info level
    invalid_credentials: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    invalid_input_data: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    invalid_email: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    password_too_short: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    bio_too_long: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    invalid_language_code: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    too_many_languages: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    event_start_time_in_past: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    event_end_time_before_start: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },
    max_participants_below_current: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.VALIDATION,
    },

    // Business logic errors - warning level
    email_already_exists: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    event_not_found: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    user_already_participant: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.BUSINESS,
    },
    event_is_full: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    user_not_event_host: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    event_already_cancelled: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.BUSINESS,
    },
    event_already_completed: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.BUSINESS,
    },
    invalid_chat_type: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    not_chat_member: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    chat_not_found: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    unauthorized_to_send: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    direct_chat_requires_two_users: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.BUSINESS,
    },
    message_not_found: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    cannot_add_self_to_direct_chat: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.BUSINESS,
    },
    unauthorized_to_delete: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    profile_not_found: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
    },
    onboarding_already_completed: {
        severity: ErrorSeverity.INFO,
        category: ErrorCategory.BUSINESS,
    },
    profile_not_onboarded: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.BUSINESS,
        requiresAction: true,
    },

    // OAuth errors
    google_auth_error: {
        severity: ErrorSeverity.ERROR,
        category: ErrorCategory.AUTH,
    },
    invalid_oauth_state: {
        severity: ErrorSeverity.WARNING,
        category: ErrorCategory.AUTH,
    },

    // Server errors
    internal_server_error: {
        severity: ErrorSeverity.ERROR,
        category: ErrorCategory.SERVER,
    },
};
