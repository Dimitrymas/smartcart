"use client";

import { ApolloClient, ApolloLink, InMemoryCache, split } from "@apollo/client";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient } from "graphql-ws";
import UploadHttpLink from "apollo-upload-client/UploadHttpLink.mjs";
import authLink from "@/shared/api/apollo/links/authLink";
import { errorLink } from "@/shared/api/apollo/links/errorLink";
import { retryLink } from "@/shared/api/apollo/links/retryLink";
import { useUserStore } from "@/shared/store/user-store";

function getApiUrl(): string {
    // Explicit API URL takes priority (required for mobile apps)
    if (process.env.NEXT_PUBLIC_API_URL) {
        return process.env.NEXT_PUBLIC_API_URL;
    }

    // Web production: same origin
    if (process.env.NODE_ENV === "production" && typeof window !== "undefined") {
        // Check if running in Capacitor/mobile
        const isCapacitor =
            window.location.protocol === "capacitor:" ||
            window.location.protocol === "ionic:" ||
            window.location.hostname === "localhost";

        if (!isCapacitor) {
            return `${window.location.origin}/graphql`;
        }
    }

    // Development or mobile without explicit URL
    return `https://${process.env.NEXT_PUBLIC_URL}/graphql`;
}

const apiUrl = getApiUrl();

function getWsUrl(): string {
    const httpUrl = apiUrl;
    return httpUrl.replace(/^http/, "ws");
}

const uploadLink = new UploadHttpLink({
    uri: apiUrl,
});

const wsLink =
    typeof window !== "undefined"
        ? new GraphQLWsLink(
              createClient({
                  url: getWsUrl(),
                  connectionParams: () => {
                      const accessToken = useUserStore.getState().tokens?.accessToken;
                      return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
                  },
                  // Keep connection alive with ping/pong
                  keepAlive: 10_000, // Send ping every 10 seconds
                  // Retry configuration
                  retryAttempts: 5,
                  shouldRetry: () => true,
                  // Lazy connection - only connect when there are active subscriptions
                  lazy: true,
                  // Connection timeout
                  connectionAckWaitTimeout: 10_000,
              })
          )
        : null;

const httpLink = ApolloLink.from([retryLink, errorLink, authLink, uploadLink]);

const splitLink =
    typeof window !== "undefined" && wsLink
        ? split(
              ({ query }) => {
                  const definition = getMainDefinition(query);
                  return (
                      definition.kind === "OperationDefinition" &&
                      definition.operation === "subscription"
                  );
              },
              wsLink,
              httpLink
          )
        : httpLink;

export const client = new ApolloClient({
    link: splitLink,
    cache: new InMemoryCache(),
});
