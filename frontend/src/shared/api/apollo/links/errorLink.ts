import { ErrorLink } from "@apollo/client/link/error";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { useUserStore } from "@/shared/store/user-store";
import { handleError, handleNetworkError, isAuthError } from "@/shared/errors";

/**
 * Apollo error link with severity-based handling
 *
 * Handles GraphQL and network errors:
 * - Classifies errors by severity (info, warning, error, critical)
 * - Shows appropriate toast notifications
 * - Handles auth errors by redirecting to login
 */
export const errorLink = new ErrorLink(({ error, operation }) => {
    const operationName = operation.operationName;

    if (CombinedGraphQLErrors.is(error)) {
        for (const err of error.errors) {
            const errorCode = (err.extensions?.code as string) || err.message;

            // Handle error with new system
            handleError(errorCode, {
                context: { operation: operationName },
            });

            // Check if this is an auth error requiring redirect
            if (isAuthError(errorCode)) {
                useUserStore.getState().unAuthorize();
                // Router redirect will happen via store subscription
                break;
            }
        }
    } else if (error) {
        // Network or other error
        const errorMessage = error?.message?.toLowerCase() || "";

        // Check for unauthorized in network error
        if (errorMessage.includes("unauthorized") || errorMessage.includes("401")) {
            handleError("unauthorized", {
                context: { operation: operationName },
            });
            useUserStore.getState().unAuthorize();
        } else {
            // Generic network error
            handleNetworkError(error as Error);
        }
    }
});
