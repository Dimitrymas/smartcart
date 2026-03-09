import { useQuery } from "@apollo/client/react";
import { ChatsDocument, GetChatMessagesDocument } from "@/shared/api/graphql";
import { useChatUIStore } from "@/shared/store/chat-store";

export const useChats = () => {
    const { data, loading, error, refetch } = useQuery(ChatsDocument, {
        fetchPolicy: "cache-and-network",
    });

    return {
        chats: data?.chats ?? [],
        loading,
        error,
        refetch,
    };
};

export const useChatMessages = (chatId: string | null) => {
    const { data, loading, error, refetch } = useQuery(GetChatMessagesDocument, {
        variables: { chatId: chatId ?? "", limit: 100, skip: 0 },
        skip: !chatId,
        fetchPolicy: "network-only",
    });

    return {
        messages: data?.getChatMessages ?? [],
        loading,
        error,
        refetch,
    };
};

export const useActiveChat = () => {
    const { activeChatId, setActiveChat } = useChatUIStore();
    const { chats } = useChats();

    const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

    return {
        activeChat,
        activeChatId,
        setActiveChat,
    };
};
