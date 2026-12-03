"use client";

import { cn } from "@/lib/utils";
import { Effect } from "effect";
import { AlertCircle, Paperclip, Send, X } from "lucide-react";
import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import type { Identity } from "spacetimedb";
import { useReducer, useSpacetimeDB, useTable } from "spacetimedb/react";
import { MessageItem } from "@/components/guestbook-message";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { reducers, tables } from "@/lib/module_bindings";
import { uploadAttachment } from "@/lib/uploads/client";
import { ALLOWED_CONTENT_TYPES, MAX_UPLOAD_BYTES } from "@/lib/uploads/shared";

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

function validateSelectedFile(file: File | null): string | null {
  if (!file) return null;
  if (!(file.type in ALLOWED_CONTENT_TYPES)) {
    return "Unsupported file type. Choose PNG, JPEG, WebP, GIF, or PDF.";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return "File exceeds the 5 MB limit.";
  }
  return null;
}

function MessageTextareaField({
  text,
  setText,
  textInputRef,
  countId,
  onKeyDown,
  disabled,
  hasTextError,
  errorId,
}: {
  text: string;
  setText: (value: string) => void;
  textInputRef: RefObject<HTMLTextAreaElement | null>;
  countId: string;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  disabled: boolean;
  hasTextError: boolean;
  errorId: string;
}) {
  const describedBy = hasTextError ? `${countId} ${errorId}` : countId;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor="guestbook-text" className="text-sm font-medium text-foreground">
          Message
        </label>
        <span
          id={countId}
          className={cn(
            "font-mono text-xs tabular-nums",
            text.length >= 450 ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {text.length}/500
        </span>
      </div>
      <textarea
        id="guestbook-text"
        ref={textInputRef}
        rows={3}
        value={text}
        maxLength={500}
        placeholder="Write a note for the guestbook... (Cmd/Ctrl+Enter to post)"
        aria-invalid={hasTextError}
        aria-describedby={describedBy}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={onKeyDown}
        disabled={disabled}
        className="min-h-20 w-full min-w-0 resize-y rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
      />
    </div>
  );
}

function AttachmentField({
  fileInputId,
  fileHintId,
  fileInputRef,
  selectedFileName,
  onFileChange,
  onClearFile,
  disabled,
  hasFileError,
  errorId,
}: {
  fileInputId: string;
  fileHintId: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  selectedFileName: string | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onClearFile: () => void;
  disabled: boolean;
  hasFileError: boolean;
  errorId: string;
}) {
  const describedBy = hasFileError ? `${fileHintId} ${errorId}` : fileHintId;
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <label
          htmlFor={fileInputId}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
        >
          <Paperclip className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>Attachment</span>
        </label>
        <span id={fileHintId} className="text-xs text-muted-foreground">
          PNG, JPEG, WebP, GIF, PDF, 5 MB max
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <input
          id={fileInputId}
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
          aria-invalid={hasFileError}
          aria-describedby={describedBy}
          onChange={onFileChange}
          className="block w-full min-w-0 text-sm text-muted-foreground file:mr-3 file:min-h-11 file:rounded-md file:border file:border-border file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground hover:file:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          disabled={disabled}
        />
        {selectedFileName ? (
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={`Remove selected attachment ${selectedFileName}`}
            onClick={() => {
              onClearFile();
              fileInputRef.current?.focus();
            }}
            disabled={disabled}
            className="shrink-0"
          >
            <X aria-hidden="true" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function GuestbookFields({
  text,
  setText,
  textInputRef,
  fileInputId,
  fileHintId,
  countId,
  fileInputRef,
  selectedFileName,
  onFileChange,
  onClearFile,
  onKeyDown,
  busy,
  isActive,
  hasTextError,
  hasFileError,
  errorId,
}: {
  text: string;
  setText: (value: string) => void;
  textInputRef: RefObject<HTMLTextAreaElement | null>;
  fileInputId: string;
  fileHintId: string;
  countId: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  selectedFileName: string | null;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onClearFile: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  busy: boolean;
  isActive: boolean;
  hasTextError: boolean;
  hasFileError: boolean;
  errorId: string;
}) {
  const disabled = inputDisabled(isActive, busy);
  return (
    <>
      <MessageTextareaField
        text={text}
        setText={setText}
        textInputRef={textInputRef}
        countId={countId}
        onKeyDown={onKeyDown}
        disabled={disabled}
        hasTextError={hasTextError}
        errorId={errorId}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <AttachmentField
          fileInputId={fileInputId}
          fileHintId={fileHintId}
          fileInputRef={fileInputRef}
          selectedFileName={selectedFileName}
          onFileChange={onFileChange}
          onClearFile={onClearFile}
          disabled={disabled}
          hasFileError={hasFileError}
          errorId={errorId}
        />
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
  textInputRef,
}: {
  idToken: string;
  isActive: boolean;
  sendMessage: (args: {
    text: string;
    attachmentKey: string | undefined;
    attachmentName: string | undefined;
  }) => Promise<void>;
  textInputRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const [text, setText] = useState("");
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ kind: "text" | "file" | "submit"; message: string } | null>(
    null,
  );
  const fileInputId = useId();
  const fileHintId = useId();
  const countId = useId();
  const errorId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  function clearFile() {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSelectedFileName(null);
    if (error?.kind === "file") setError(null);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    const validationError = validateSelectedFile(file);
    if (validationError) {
      event.target.value = "";
      setSelectedFileName(null);
      setError({ kind: "file", message: validationError });
      return;
    }
    setSelectedFileName(file?.name ?? null);
    if (error?.kind === "file") setError(null);
  }

  async function submitForm() {
    if (!text.trim()) {
      setError({ kind: "text", message: "Enter a message before posting." });
      textInputRef.current?.focus();
      return;
    }
    const file = fileInputRef.current?.files?.[0] ?? null;
    const fileValidationError = validateSelectedFile(file);
    if (fileValidationError) {
      setError({ kind: "file", message: fileValidationError });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const attachment = await uploadSelectedFile(file, idToken);
      await sendMessage(buildMessage(text, file, attachment));
      setText("");
      clearFile();
    } catch (cause) {
      setError({ kind: "submit", message: errorMessage(cause) });
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitForm();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key === "Enter" &&
      !inputDisabled(isActive, busy)
    ) {
      event.preventDefault();
      void submitForm();
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" aria-busy={busy} noValidate>
      <GuestbookFields
        text={text}
        setText={(value) => {
          setText(value);
          if (error?.kind === "text" && value.trim()) setError(null);
        }}
        textInputRef={textInputRef}
        fileInputId={fileInputId}
        fileHintId={fileHintId}
        countId={countId}
        fileInputRef={fileInputRef}
        selectedFileName={selectedFileName}
        onFileChange={onFileChange}
        onClearFile={clearFile}
        onKeyDown={onKeyDown}
        busy={busy}
        isActive={isActive}
        hasTextError={error?.kind === "text"}
        hasFileError={error?.kind === "file"}
        errorId={errorId}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error.message}</span>
        </p>
      ) : null}
    </form>
  );
}

function MessageListStatus({ loading, empty }: { loading: boolean; empty: boolean }) {
  if (loading) {
    return <li className="py-4 text-sm text-muted-foreground">Loading messages...</li>;
  }
  if (empty) {
    return (
      <li className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
        No messages yet. Be the first!
      </li>
    );
  }
  return null;
}

function isOwnMessage(sender: Identity, identity: Identity | undefined) {
  return identity ? sender.isEqual(identity) : false;
}

function connectionStatus(isActive: boolean, hasError: boolean) {
  if (isActive) {
    return { label: "Live", variant: "default" as const, dotClass: "bg-primary-foreground" };
  }
  if (hasError) {
    return { label: "Offline", variant: "destructive" as const, dotClass: "bg-destructive" };
  }
  return { label: "Connecting", variant: "secondary" as const, dotClass: "bg-muted-foreground" };
}

function feedAnnouncement(messagesReady: boolean, count: number) {
  if (!messagesReady) return "Loading messages.";
  if (count === 0) return "No messages yet.";
  return `${count} ${count === 1 ? "message" : "messages"} in guestbook.`;
}

function GuestbookErrorAlert({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

function GuestbookHeader({
  isActive,
  hasError,
  onlineCount,
}: {
  isActive: boolean;
  hasError: boolean;
  onlineCount: number;
}) {
  const status = connectionStatus(isActive, hasError);
  return (
    <CardHeader className="border-b border-border pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle>Realtime feed</CardTitle>
        <div className="flex items-center gap-2">
          {isActive && onlineCount > 0 ? (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {onlineCount} online
            </span>
          ) : null}
          <Badge variant={status.variant} role="status">
            <span aria-hidden="true" className={cn("size-1.5 rounded-full", status.dotClass)} />
            {status.label}
          </Badge>
        </div>
      </div>
      <CardDescription>
        Public feed synced through SpacetimeDB. Deleting a message removes the entry from the table,
        not its R2 file.
      </CardDescription>
    </CardHeader>
  );
}

export function Guestbook({ idToken }: { idToken: string }) {
  const { isActive, identity, connectionError } = useSpacetimeDB();
  const [messages, messagesReady] = useTable(tables.message);
  const [users] = useTable(tables.user);
  const sendMessage = useReducer(reducers.sendMessage);
  const deleteMessage = useReducer(reducers.deleteMessage);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);

  async function deleteOwnMessage(id: bigint) {
    setDeleteError(null);
    setDeletingId(id);
    try {
      await deleteMessage({ id });
      textInputRef.current?.focus();
    } catch (cause) {
      setDeleteError(errorMessage(cause));
    } finally {
      setDeletingId(null);
    }
  }

  const sorted = [...messages].sort(
    (a, b) => b.sent.toDate().getTime() - a.sent.toDate().getTime(),
  );
  const nameOf = (hex: string) => users.find((user) => user.identity.toHexString() === hex);
  const onlineCount = users.filter((user) => user.online).length;

  return (
    <Card>
      <GuestbookHeader
        isActive={isActive}
        hasError={Boolean(connectionError)}
        onlineCount={onlineCount}
      />
      <CardContent className="flex flex-col gap-6">
        {connectionError ? (
          <GuestbookErrorAlert
            message={`Connection interrupted: ${connectionError.message}. Reconnecting automatically; if this persists, sign out and sign in again.`}
          />
        ) : null}
        <GuestbookForm
          idToken={idToken}
          isActive={isActive}
          sendMessage={sendMessage}
          textInputRef={textInputRef}
        />
        {deleteError ? (
          <GuestbookErrorAlert message={`Could not delete message: ${deleteError}`} />
        ) : null}
        <p className="sr-only" aria-live="polite">
          {feedAnnouncement(messagesReady, sorted.length)}
        </p>
        <ul className="flex flex-col divide-y divide-border">
          <MessageListStatus loading={!messagesReady} empty={sorted.length === 0} />
          {sorted.map((message) => (
            <MessageItem
              key={message.id.toString()}
              message={message}
              author={nameOf(message.sender.toHexString())}
              mine={isOwnMessage(message.sender, identity)}
              deleteDisabled={!isActive}
              deleting={deletingId === message.id}
              onDelete={() => void deleteOwnMessage(message.id)}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
