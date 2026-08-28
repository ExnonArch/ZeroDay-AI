import { useState, useRef, useEffect } from "react";
import { askZeroDay } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, X, Send, Loader2 } from "lucide-react";

export function ChatInterface() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom whenever messages or loading state change
  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const response = await askZeroDay(userMsg);
      // Safely extract response text across common FastAPI response key formats
      const replyText =
        response?.response ||
        response?.answer ||
        response?.data ||
        response?.message ||
        (typeof response === "string" ? response : "No response received.");

      setMessages((prev) => [...prev, { role: "ai", text: replyText }]);
    } catch (error: any) {
      console.error("ZeroDay AI Chat Error:", error);
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: `⚠️ Error connecting to ZeroDay backend: ${error?.message || "Server offline"}.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          className="size-14 rounded-full bg-cyan-600 hover:bg-cyan-500 shadow-lg shadow-cyan-950/50 text-white flex items-center justify-center transition-transform hover:scale-105"
          aria-label="Open ZeroDay AI Assistant"
        >
          <MessageSquare className="size-6" />
        </Button>
      ) : (
        <Card className="w-[350px] sm:w-[400px] border-cyan-900 bg-slate-950/95 text-cyan-50 shadow-2xl backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-cyan-900/50">
            <CardTitle className="text-cyan-400 text-base flex items-center gap-2">
              <MessageSquare className="size-5" /> ZeroDay AI Assistant
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="size-8 text-slate-400 hover:text-white hover:bg-cyan-950/50"
            >
              <X className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            <ScrollArea className="h-[320px] mb-4 pr-3">
              {messages.length === 0 ? (
                <div className="text-slate-500 text-center text-sm mt-24 px-4">
                  Ask me about security architecture, penetration testing, or OWASP vulnerabilities...
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`mb-3 p-3 rounded-lg text-sm ${
                      msg.role === "user"
                        ? "bg-cyan-950/60 border border-cyan-800/50 text-white ml-auto w-[85%]"
                        : "bg-slate-900 text-cyan-100 border border-slate-800 mr-auto w-[90%]"
                    }`}
                  >
                    <strong className="block text-[11px] text-cyan-400 mb-1">
                      {msg.role === "user" ? "You" : "ZeroDay AI"}
                    </strong>
                    <span className="whitespace-pre-wrap">{msg.text}</span>
                  </div>
                ))
              )}

              {loading && (
                <div className="flex items-center text-cyan-500 text-sm mt-2 p-2 bg-slate-900 rounded-lg w-fit border border-slate-800">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing threat vectors...
                </div>
              )}
              <div ref={scrollEndRef} />
            </ScrollArea>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2 pt-2 border-t border-cyan-900/30"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                placeholder="Type a security query..."
                className="bg-slate-900 border-cyan-900 text-white text-sm focus-visible:ring-cyan-500 disabled:opacity-50"
              />
              <Button
                type="submit"
                disabled={loading || !input.trim()}
                size="icon"
                className="bg-cyan-600 hover:bg-cyan-500 shrink-0 disabled:opacity-50"
              >
                <Send className="size-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}