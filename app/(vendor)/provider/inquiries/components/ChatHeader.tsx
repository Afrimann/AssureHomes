"use client";

import { ConversationItem } from "@/lib/types";
import { useEffect, useState } from "react";
import CustomBooking from "./CustomBooking";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChatHeaderProps {
  conversationId: string;
  conversations: ConversationItem[]; // Receive from parent instead of fetching
}

export default function ChatHeader({
  conversationId,
  conversations,
}: ChatHeaderProps) {
  const [currentConversation, setCurrentConversation] =
    useState<ConversationItem | null>(null);
  const [openCustomModal, setOpenCustomModal] = useState(false);

  useEffect(() => {
    // Find the conversation by ID
    const conv = conversations.find(
      (c: ConversationItem) => String(c.conversation_id) === conversationId
    );
    setCurrentConversation(conv || null);
  }, [conversationId, conversations]);
  if (!currentConversation) {
    return (
      <div className="flex justify-between items-center bg-white p-4 border-b">
        <div className="text-gray-500">Loading chat...</div>
      </div>
    );
  }
  const { other_user } = currentConversation;
  const initials =
    other_user.full_name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="flex justify-between items-center bg-white p-4 border-b shadow-sm">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div className="relative shrink-0">
          <Avatar className="h-10 w-10 border-2 border-gray-200">
            <AvatarImage
              src={other_user.photo_url || undefined}
              alt={other_user.full_name}
              className="object-cover"
            />
            <AvatarFallback className="bg-gray-200 font-semibold text-gray-700">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-base text-gray-900 truncate">
            {other_user.full_name}
          </h3>
        </div>
      </div>

      <div className="shrink-0">
        <CustomBooking
          onOpenChange={setOpenCustomModal}
          open={openCustomModal}
          conversationId={conversationId}
        />
      </div>
    </div>
  );
}
