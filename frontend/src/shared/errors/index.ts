// Types
export {
    ErrorSeverity,
    ErrorCategory,
    AUTH_ERROR_CODES,
    VALIDATION_ERROR_CODES,
    BUSINESS_ERROR_CODES,
    ERROR_CONFIG,
} from "./types";
export type { ErrorInfo, ErrorConfig } from "./types";

// Handler
export {
    handleError,
    handleNetworkError,
    classifyError,
    isAuthError,
    isValidationError,
} from "./error-handler";

// Reporter
export { reportError, reportNetworkError } from "./error-reporter";
