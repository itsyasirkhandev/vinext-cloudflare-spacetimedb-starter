"use client";

import { Effect } from "effect";
import { Paperclip, Send } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type RefObject } from "react";
import type { Identity } from "spacetimedb";
import { useReducer, useSpacetimeDB, useTable } from "spacetimedb/react";
import { MessageItem } from "@/components/guestbook-message";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { reducers, tables } from "@/lib/module_bindings";
import { uploadAttachment } from "@/lib/uploads/client";

async function uploadSelectedFile(file: File | null, idToken: string) {
  return file ? Effect.runPromise(uploadAttachment(file, idToken)) : undefined;
}

function errorMessage(cause: unknown) {
  return cause instanceof Error ? cause.message : String(cause);
}

function buildMessage(
  text: string,
  file: File | null,
  attachment: Awaited<ReturnType<typeof uploadSelectedFile>>,
) {
  return { text, attachmentKey: attachment?.key, attachmentName: file?.name };
}

function inputDisabled(isActive: boolean, busy: boolean) {
  return !isActive || busy;
}

function GuestbookFields({
  text,
  setText,
  fileInputId,
  fileInputRef,
  busy,
  isActive,
}: {
  text: string;
  setText: (value: string) => void;
  fileInputId: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  busy: boolean;
  isActive: boolean;
}) {
  const disabled = inputDisabled(isActive, busy);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="guestbook-text" className="text-sm font-medium text-foreground">
          Message
        </label>
        <Input
          id="guestbook-text"
          value={text}
          maxLength={500}
          placeholder="Write a note to test realtime sync…"
          onChange={(event) => setText(event.target.value)}
          disabled={disabled}
          className="min-h-11 bg-background"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={fileInputId} className="text-xs font-medium text-muted-foreground">
            <Paperclip className="mr-1 inline size-3.5" aria-hidden="true" />
            Optional attachment (PNG, JPEG, WebP, GIF, PDF, 5 MB max)
          </label>
          <input
            id={fileInputId}
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
            className="max-w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-foreground"
            disabled={disabled}
          />
        </div>
        <Button type="submit" disabled={disabled || !text.trim()} className="min-h-11 px-5">
          <Send aria-hidden="true" />
          {busy ? "Sending…" : "Send"}
        </Button>
      </div>
    </div>
  );
}

function GuestbookForm({
  idToken,
  isActive,
  sendMessage,
}: {
  idToken: string;
  isActive: boolean;
  sendMessage: (args: {
    text: string;
    attachmentKey: string | undefined;
    attachmentName: string | undefined;
  }) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) return;
    const file = fileInputRef.current?.files?.[0] ?? null;
    setBusy(true);
    setError(null);
    try {
      const attachment = await uploadSelectedFile(file, idToken);
      await sendMessage(buildMessage(text, file, attachment));
      setText("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3" aria-busy={busy}>
      <GuestbookFields
        text={text}
        setText={setText}
        fileInputId={fileInputId}
        fileInputRef={fileInputRef}
        busy={busy}
        isActive={isActive}
      />
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function MessageListStatus({ loading, empty }: { loading: boolean; empty: boolean }) {
  if (loading) {
    return (
      <li className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        Loading messages…
      </li>
    );
  }
  if (empty) {
    return (
      <li className="rounded-md border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        No messages yet. Be the first!
      </li>
    );
  }
  return null;
}

function isOwnMessage(sender: Identity, identity: Identity | undefined) {
  return identity ? sender.isEqual(identity) : false;
}

export function Guestbook({ idToken }: { idToken: string }) {
  const { isActive, identity, connectionError } = useSpacetimeDB();
  const [messages, messagesReady] = useTable(tables.message);
  const [users] = useTable(tables.user);
  const sendMessage = useReducer(reducers.sendMessage);
  const deleteMessage = useReducer(reducers.deleteMessage);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function deleteOwnMessage(id: bigint) {
    setDeleteError(null);
    try {
      await deleteMessage({ id });
    } catch (cause) {
      setDeleteError(errorMessage(cause));
    }
  }

  const sorted = [...messages].sort((a, b) => (a.sent.toDate() < b.sent.toDate() ? 1 : -1));
  const nameOf = (hex: string) => users.find((user) => user.identity.toHexString() === hex);

  return (
    <Card className="border-border bg-card shadow-xs">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="flex flex-wrap items-center justify-between gap-2 font-heading text-lg">
          <span>Realtime guestbook</span>
          <span
            className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-secondary px-2.5 py-0.5 font-sans text-xs font-medium text-foreground"
            aria-live="polite"
          >
            <span
              className={
                isActive
                  ? "size-2 rounded-full bg-status-live"
                  : "size-2 rounded-full bg-muted-foreground"
              }
              aria-hidden="true"
            />
            {isActive ? "Live" : "Connecting"}
          </span>
        </CardTitle>
        <CardDescription className="text-muted-foreground">
          This guestbook is public. Messages and attachments can be read by anyone. Deleting a
          message does not delete its attachment.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 pt-5">
        {connectionError ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          >
            Connection interrupted: {connectionError.message}. Reconnecting automatically; if the
            connection does not recover, sign out and sign in again.
          </p>
        ) : null}
        <GuestbookForm idToken={idToken} isActive={isActive} sendMessage={sendMessage} />

        {deleteError ? (
          <p role="alert" className="text-sm text-destructive">
            Could not delete message: {deleteError}
          </p>
        ) : null}
        <ul className="flex flex-col divide-y divide-border" aria-live="polite">
          <MessageListStatus loading={!messagesReady} empty={sorted.length === 0} />
          {sorted.map((message) => (
            <MessageItem
              key={message.id.toString()}
              message={message}
              author={nameOf(message.sender.toHexString())}
              mine={isOwnMessage(message.sender, identity)}
              deleteDisabled={!isActive}
              onDelete={() => void deleteOwnMessage(message.id)}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
