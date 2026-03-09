import { RetryLink } from "@apollo/client/link/retry";

/**
 * Retry link for handling transient network failures
 *
 * Automatically retries failed requests with exponential backoff.
 * Only retries network errors, not GraphQL errors.
 */
export const retryLink = new RetryLink({
    delay: {
        initial: 300,
        max: 3000,
        jitter: true,
    },
    attempts: {
        max: 3,
        retryIf: (error) => {
            // Only retry network errors, not GraphQL errors
            const isNetworkError =
                !!error && !("result" in error && (error as { result?: unknown }).result);

            // Don't retry if we're offline
            if (typeof navigator !== "undefined" && !navigator.onLine) {
                return false;
            }

            return isNetworkError;
        },
    },
});
