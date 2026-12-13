"use client";

import { useState } from "react";
import type { Note } from "@/types";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analystName } from "@/data/mock/base";
import { formatDateTime } from "@/lib/format";

export function Notes({ notes, onAdd }: { notes: Note[]; onAdd: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      {notes.length === 0 ? (
        <p className="text-muted-foreground">No notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {notes.map((n) => (
            <li key={n.id} className="rounded-md border bg-raised/60 p-2.5">
              <p className="whitespace-pre-wrap break-words">{n.text}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {analystName(n.authorId)}, {formatDateTime(n.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          onAdd(text);
          setText("");
        }}
        className="space-y-2"
      >
        <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Record what you checked and what you found" aria-label="New note" rows={3} />
        <Button type="submit" size="sm" disabled={!text.trim()}>Add note</Button>
      </form>
    </div>
  );
}
