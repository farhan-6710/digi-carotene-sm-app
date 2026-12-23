import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

import { getLinkedMessageId } from "@/utils/chat/chatLink";

// The message that a row of the chat window opens. Give chatRef to the element around the chat: the page scrolls to it
// once the messages are there. messageId goes to scrollToCommentId of TaskChat.
// linkKey: another one for each click on a row, or null
export function useLinkedMessage(isLoaded) {
  const { hash, key } = useLocation();
  const chatRef = useRef(null);
  const messageId = getLinkedMessageId(hash);

  // key: the same row can be opened again
  useEffect(() => {
    if (messageId && isLoaded) chatRef.current?.scrollIntoView({ block: "center" });
  }, [messageId, isLoaded, key]);

  return { chatRef, messageId, linkKey: messageId ? key : null };
}
