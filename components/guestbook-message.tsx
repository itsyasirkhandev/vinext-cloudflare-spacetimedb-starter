"use client";

import { FileText, Loader2, Trash2 } from "lucide-react";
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
  const url = uploadUrl(attachmentKey);
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="mt-2 inline-block max-w-full rounded-md"
    >
      <img
        src={url}
        alt={name || "Attachment"}
        width={640}
        height={384}
        className="h-auto max-h-64 w-auto max-w-full rounded-md border border-border object-contain"
        loading="lazy"
      />
    </a>
  );
}

function MessageAttachment({ message }: { message: Message }) {
  if (!message.attachmentKey) return null;
  if (message.attachmentKey.endsWith(".pdf")) {
    return (
      <a
        className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-4"
        href={uploadUrl(message.attachmentKey)}
        target="_blank"
        rel="noreferrer"
      >
        <FileText className="size-4 shrink-0" aria-hidden="true" />
        <span>{message.attachmentName || "Download attachment"}</span>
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
    <Avatar aria-hidden="true">
      <AuthorImage avatarUrl={author?.avatarUrl} />
      <AvatarFallback>{(author?.name ?? "?").slice(0, 1).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

const timestampFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

function AuthorDetails({ author, message }: { author: User | undefined; message: Message }) {
  const sentDate = message.sent.toDate();
  const iso = sentDate.toISOString();
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
      <span className="font-medium text-foreground">{author?.name ?? "Unknown"}</span>
      <time
        className="font-mono text-xs text-muted-foreground tabular-nums"
        dateTime={iso}
        title={iso}
        suppressHydrationWarning
      >
        {timestampFormat.format(sentDate)}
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
  deleting = false,
}: {
  message: Message;
  author: User | undefined;
  mine: boolean;
  onDelete: () => void;
  deleteDisabled?: boolean;
  deleting?: boolean;
}) {
  const authorLabel = author?.name ?? "Unknown";
  const snippet = message.text.trim().slice(0, 32);
  return (
    <li className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <AuthorAvatar author={author} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <AuthorDetails author={author} message={message} />
        <p className="text-sm leading-relaxed break-words [overflow-wrap:anywhere] text-foreground">
          {message.text}
        </p>
        <MessageAttachment message={message} />
      </div>
      {mine ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Delete message by ${authorLabel}: ${snippet}`}
          aria-busy={deleting}
          onClick={onDelete}
          disabled={deleteDisabled || deleting}
          className="hover:bg-destructive/10 hover:text-destructive"
        >
          {deleting ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 aria-hidden="true" />
          )}
        </Button>
      ) : null}
    </li>
  );
}
