import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Bot, Send, User } from "lucide-react";
import { PageHeader, Panel, IllustrativeBadge } from "@/components/coolbeam/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/copilot")({
  head: () => ({ meta: [ { title: "AI Climate Copilot — CoolBeam AI" }, { name: "description", content: "Ask climate questions and get guided suggestions." }, { property: "og:title", content: "AI Climate Copilot — CoolBeam AI" }, { property: "og:description", content: "Ask climate questions and get guided suggestions." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" } ] }),
  component: CopilotPage,
});

type Msg = { role: "user" | "bot"; text: string };
const SUGGESTIONS = ["Which zone is hottest?", "Best way to cool rooftops?", "How do trees reduce carbon?"];

function reply(q: string): string {
  const s = q.toLowerCase();
  if (s.includes("hot")) return "In the sample district, Highway Junction (C2) is hottest at about 46°C. Street trees or reflective pavement would help most there.";
  if (s.includes("roof")) return "Cool roofs reflect sunlight and can lower rooftop temperatures by roughly 2–3°C in this sample model. Green roofs cool slightly more and add habitat.";
  if (s.includes("tree") || s.includes("carbon")) return "Trees shade surfaces, cool the air through evaporation and absorb CO₂ as they grow — in this model about 18 t CO₂ per zone per year.";
  return "I'm a preview copilot with sample answers. Try asking about hot zones, roofs, trees or carbon.";
}

function CopilotPage() {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "bot", text: "Hi! I'm the CoolBeam Climate Copilot. Ask me about heat hotspots or cooling ideas." }]);
  const [q, setQ] = useState("");
  const ask = (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "user", text }, { role: "bot", text: reply(text) }]);
    setQ("");
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); ask(q); };
  return (
    <>
      <PageHeader eyebrow="AI Climate Copilot" title="Ask the copilot" description="A preview of the assistant. Answers are pre-written samples until the AI connection is added." />
      <Panel className="mx-auto max-w-3xl">
        <div className="mb-3 flex justify-end"><IllustrativeBadge /></div>
        <div className="h-96 space-y-3 overflow-y-auto rounded-lg bg-muted p-4" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end gap-2" : "flex gap-2"}>
              {m.role === "bot" && <Bot className="mt-1 size-5 shrink-0 text-accent" />}
              <p className={m.role === "user" ? "max-w-[80%] rounded-xl bg-primary px-3 py-2 text-sm text-primary-foreground" : "max-w-[80%] rounded-xl border bg-card px-3 py-2 text-sm"}>{m.text}</p>
              {m.role === "user" && <User className="mt-1 size-5 shrink-0 text-muted-foreground" />}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => <Button key={s} variant="outline" size="sm" onClick={() => ask(s)}>{s}</Button>)}
        </div>
        <form onSubmit={onSubmit} className="mt-3 flex gap-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about urban heat or carbon…" aria-label="Your question" />
          <Button type="submit" aria-label="Send"><Send className="size-4" /></Button>
        </form>
      </Panel>
    </>
  );
}
