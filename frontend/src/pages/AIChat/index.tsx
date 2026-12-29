import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { aiApi } from '@/services';
import { errorMessage } from '@/services/api';
import { Hero3D, Reveal } from '@/components/animations';
import { GlassCard } from '@/components/ui';
import { toast } from '@/store/toast';
import { cn } from '@/lib/format';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

const initial: Msg[] = [{ role: 'assistant', content: 'Xin chào! Mình là trợ lý AI của DichVuPet 🐾. Bạn cần tư vấn về chăm sóc, dinh dưỡng, tiêm phòng hay bảng giá dịch vụ?' }];
const starters = ['Lịch tiêm phòng cho chó con', 'Bảng giá dịch vụ', 'Chế độ ăn cho mèo', 'Giờ mở cửa'];

export default function AIChat() {
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [suggestions, setSuggestions] = useState(starters);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy]);

  const send = async (content: string) => {
    const msg = content.trim();
    if (!msg || busy) return;
    const history = messages.slice(-10);
    setMessages((m) => [...m, { role: 'user', content: msg }]);
    setText('');
    setBusy(true);
    try {
      const res = await aiApi.chat(msg, history);
      setMessages((m) => [...m, { role: 'assistant', content: res.reply }]);
      setSuggestions(res.suggestions);
    } catch (err) {
      toast.error(errorMessage(err));
      setMessages((m) => [...m, { role: 'assistant', content: 'Xin lỗi, mình đang gặp sự cố kết nối. Bạn thử lại sau nhé 🙏' }]);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void send(text);
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1fr_1.6fr]">
      <Reveal direction="right" className="hidden lg:block">
        <GlassCard variant="strong" className="relative flex h-full min-h-[480px] flex-col justify-end overflow-hidden">
          <Hero3D variant="orb" />
          <div className="relative space-y-2">
            <h1 className="text-3xl font-black"><span className="neon-text">Trợ lý AI</span></h1>
            <p className="text-sm text-white/90">Tư vấn chăm sóc, dinh dưỡng, tiêm phòng 24/7 – nhanh chóng và thân thiện.</p>
          </div>
        </GlassCard>
      </Reveal>

      <GlassCard variant="strong" className="flex h-[78vh] min-h-[520px] flex-col p-0">
        <header className="flex items-center gap-3 border-b border-white/20 px-5 py-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 to-pink-400"><Sparkles className="h-5 w-5" /></span>
          <div className="leading-tight"><p className="font-bold">Trợ lý DichVuPet</p><p className="flex items-center gap-1.5 text-xs text-emerald-200"><span className="h-2 w-2 animate-pulse-soft rounded-full bg-emerald-400" />Đang trực tuyến</p></div>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" role="log" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn('max-w-[85%] whitespace-pre-line rounded-3xl px-4 py-2.5 text-sm leading-relaxed', m.role === 'user' ? 'btn-neon rounded-br-md' : 'glass rounded-bl-md')}>{m.content}</div>
            </div>
          ))}
          {busy && (
            <div className="flex"><div className="glass flex gap-1.5 rounded-3xl rounded-bl-md px-4 py-3" aria-label="Đang trả lời">
              {[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-white/80" style={{ animationDelay: `${d * 0.15}s` }} />)}
            </div></div>
          )}
          <div ref={endRef} />
        </div>

        <div className="space-y-3 border-t border-white/20 p-4">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => <button key={s} onClick={() => send(s)} disabled={busy} className="glass rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-white/25 disabled:opacity-50">{s}</button>)}
          </div>
          <form onSubmit={submit} className="flex gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Nhập câu hỏi về thú cưng của bạn..." aria-label="Tin nhắn" className="field rounded-full" />
            <button type="submit" disabled={busy || !text.trim()} aria-label="Gửi" className="btn-neon flex h-12 w-12 shrink-0 items-center justify-center rounded-full disabled:opacity-50"><Send className="h-5 w-5" /></button>
          </form>
        </div>
      </GlassCard>
    </div>
  );
}
