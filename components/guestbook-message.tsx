"use client";

import { Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { Message, User } from "@/lib/module_bindings/types";
import { uploadUrl } from "@/lib/uploads/shared";

function ImageAttachment({
  attachmentKey,
  name,
}: {
  attachmentKey: string;
  name: string | undefined;
}) {
  return (
    <img
      src={uploadUrl(attachmentKey)}
      alt={name || "Attachment"}
      width={640}
      height={360}
      className="mt-1 max-h-64 w-auto rounded-md border border-border object-contain"
      loading="lazy"
    />
  );
}

function MessageAttachment({ message }: { message: Message }) {
  if (!message.attachmentKey) return null;
  if (message.attachmentKey.endsWith(".pdf")) {
    return (
      <a
        className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-brand underline underline-offset-4 hover:opacity-85"
        href={uploadUrl(message.attachmentKey)}
      >
        {message.attachmentName || "Download attachment"}
      </a>
    );
  }
  return <ImageAttachment attachmentKey={message.attachmentKey} name={message.attachmentName} />;
}

function AuthorImage({ avatarUrl }: { avatarUrl?: string }) {
  return avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null;
}

function AuthorAvatar({ author }: { author: User | undefined }) {
  return (
    <Avatar>
      <AuthorImage avatarUrl={author?.avatarUrl} />
      <AvatarFallback>{(author?.name ?? "?").slice(0, 1).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

function AuthorDetails({ author, message }: { author: User | undefined; message: Message }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
      <span className="font-medium text-foreground">{author?.name ?? "Unknown"}</span>
      <time
        className="text-xs text-muted-foreground"
        dateTime={message.sent.toDate().toISOString()}
      >
        {message.sent.toDate().toLocaleString()}
      </time>
    </p>
  );
}

export function MessageItem({
  message,
  author,
  mine,
  onDelete,
  deleteDisabled = false,
}: {
  message: Message;
  author: User | undefined;
  mine: boolean;
  onDelete: () => void;
  deleteDisabled?: boolean;
}) {
  return (
    <li className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <AuthorAvatar author={author} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <AuthorDetails author={author} message={message} />
        <p className="break-words text-sm leading-relaxed text-foreground">{message.text}</p>
        <MessageAttachment message={message} />
      </div>
      {mine ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Delete message"
          onClick={onDelete}
          disabled={deleteDisabled}
          className="min-h-11 min-w-11 shrink-0"
        >
          <Trash2 aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}
