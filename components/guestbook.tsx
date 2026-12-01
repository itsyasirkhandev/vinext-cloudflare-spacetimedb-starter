"use client";

import { cn } from "cn";
import { Effect } from "effect";
import { AlertCircle, Paperclip, Send } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type RefObject } from "react";
import type { Identity } from "spacetimedb";
import { useReducer, useSpacetimeDB, useTable } from "spacetimedb/react";
import { MessageItem } from "@/components/guestbook-message";
import { Badge } from "@/components/ui/badge";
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
  textInputRef,
  fileInputId,
  fileInputRef,
  busy,
  isActive,
  hasError,
  errorId,
}: {
  text: string;
  setText: (value: string) => void;
  textInputRef: RefObject<HTMLInputElement | null>;
  fileInputId: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  busy: boolean;
  isActive: boolean;
  hasError: boolean;
  errorId: string;
}) {
  const disabled = inputDisabled(isActive, busy);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor="guestbook-text" className="text-sm font-medium text-foreground">
            Message
          </label>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {text.length}/500
          </span>
        </div>
        <Input
          id="guestbook-text"
          ref={textInputRef}
          value={text}
          maxLength={500}
          placeholder="Write a note for the guestbook..."
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          onChange={(event) => setText(event.target.value)}
          disabled={disabled}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label
            htmlFor={fileInputId}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"
          >
            <Paperclip className="size-4 shrink-0" aria-hidden="true" />
            <span>Attachment (PNG, JPEG, WebP, GIF, PDF, 5 MB max)</span>
          </label>
          <input
            id={fileInputId}
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
            className="block w-full min-w-0 text-sm text-muted-foreground file:mr-3 file:min-h-9 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted"
            disabled={disabled}
          />
        </div>
        <Button type="submit" disabled={disabled} className="w-full shrink-0 sm:w-auto">
          <Send aria-hidden="true" />
          {busy ? "Sending..." : "Post message"}
        </Button>
      </div>
    </>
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
  const errorId = useId();
  const textInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) {
      setError("Enter a message before posting.");
      textInputRef.current?.focus();
      return;
    }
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
    <form onSubmit={onSubmit} className="flex flex-col gap-4" aria-busy={busy} noValidate>
      <GuestbookFields
        text={text}
        setText={(value) => {
          setText(value);
          if (error && value.trim()) setError(null);
        }}
        textInputRef={textInputRef}
        fileInputId={fileInputId}
        fileInputRef={fileInputRef}
        busy={busy}
        isActive={isActive}
        hasError={Boolean(error)}
        errorId={errorId}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </form>
  );
}

function MessageListStatus({ loading, empty }: { loading: boolean; empty: boolean }) {
  if (loading) {
    return (
      <li role="status" className="py-4 text-sm text-muted-foreground">
        Loading guestbook messages...
      </li>
    );
  }
  if (empty) {
    return (
      <li className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        No messages yet. Post the first note above.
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
    <Card>
      <CardHeader className="border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Realtime guestbook</CardTitle>
          <Badge variant={isActive ? "default" : "secondary"}>
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-full",
                isActive ? "bg-primary-foreground" : "bg-muted-foreground",
              )}
            />
            {isActive ? "Live" : "Connecting"}
          </Badge>
        </div>
        <CardDescription>
          Public feed synced through SpacetimeDB. Deleting a message removes the entry from the
          table, not its R2 file.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 pt-5">
        {connectionError ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>
              Connection interrupted: {connectionError.message}. Reconnecting automatically; if
              this persists, sign out and sign in again.
            </span>
          </p>
        ) : null}
        <GuestbookForm idToken={idToken} isActive={isActive} sendMessage={sendMessage} />

        {deleteError ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>Could not delete message: {deleteError}</span>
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
