"use client";

import React, { useEffect, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

interface Email {
  id: string;
  from: string;
  address: string;
  time: string;
  message: string;
  subject: string;
  tag: string;
  read: boolean;
}

const URL =
  "https://gist.githubusercontent.com/barbinbrad/13609dd592e31d8307dec955889e174d/raw/d9a29d9ff4053e5539e57bdd9e75c9fe527a0096/inbox.json";

export default function Home() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selected, setSelected] = useState<Email | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(URL)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
      })
      .then((data: Email[]) => {
        const normalized = data.map((e) => ({
          ...e,
          read: String(e.read) === "true",
        }));
        setEmails(normalized);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleSelectEmail(email: Email) {
    setSelected(email);
    setEmails((prev) =>
      prev.map((e) => (e.id === email.id ? { ...e, read: true } : e)),
    );
  }

  if (loading) {
    return <div style={centered}>Loading...</div>;
  }
  return (
    <div className="flex h-screen overflow-hidden">
      {/* ---- left pane --- */}
      <div className="w-80 shrink-0 border-r flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <span className="font-semibold text-sm">Inbox</span>
          <Badge variant="default">
            {emails.filter((e) => !e.read).length} unread
          </Badge>
        </div>

        <ScrollArea className="flex-1">
          {emails.map((email) => (
            <div key={email.id}>
              <button
                onClick={() => handleSelectEmail(email)}
                className={[
                  "w-full text-left px-4 py-3 horder-l-2 transition-colors",
                  email.read
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-white text-gray-900 hover:bg-gray-50",
                  selected?.id === email.id
                    ? "border-l-primary"
                    : "border-l-transparent",
                ].join(" ")}
              >
                <p className="text-sm font-semibold truncate">{email.from}</p>
                <p className="text-xs truncate opacity-75">{email.subject}</p>
                <p className="text-xs opacity-50 mt-0.5">
                  {new Date(email.time).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </button>
              <Separator />
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* --- right pane ---*/}
      <ScrollArea className="flex-1">
        {selected ? (
          <>
            <div className="px-8 py-6 border-b">
              <h2 className="text-xl font-bold mb-1">{selected.subject}</h2>
              <p className="text-sm text-muted-foreground">
                {selected.from}{" "}
                <span className="text-muted-foreground/60">
                  &lt;{selected.address}&gt;
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {new Date(selected.time).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
            <div className="px-8 py-6 text-sm leading-relaxed whitespace-pre-wrap">
              {selected.message}
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground text-sm pt-40">
            Select an email to read it
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

const centered: React.CSSProperties = {
  display: "flex",
  height: "100vh",
  alignItems: "center",
  justifyContent: "center",
};

const Styles: Record<string, React.CSSProperties> = {
  root: {
    display: "flex",
    height: "100vh",
    fontFamily: "sans-serif",
    overflow: "hidden",
  },
};
