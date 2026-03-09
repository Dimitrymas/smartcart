import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Simple UI state store for chat - actual data comes from Apollo
export interface ChatUIState {
    activeChatId: string | null;
    setActiveChat: (id: string | null) => void;
}

const localStorage = typeof window !== "undefined" ? window.localStorage : undefined;

const persistedState = (() => {
    try {
        return JSON.parse(localStorage?.getItem("chat-ui-storage") || "{}").state || {};
    } catch {
        return {};
    }
})();

export const useChatUIStore = create<ChatUIState>()(
    persist(
        (set) => ({
            activeChatId: persistedState.activeChatId || null,
            setActiveChat: (id: string | null) => set({ activeChatId: id }),
        }),
        {
            name: "chat-ui-storage",
            storage: createJSONStorage(() => localStorage as Storage),
        }
    )
);
