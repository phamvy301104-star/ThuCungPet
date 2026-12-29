import { useEffect, useRef, useState, type FormEvent } from 'react';
import axios from 'axios';
import { Button, Input } from '@/components/ui';
import { useApi } from '@/hooks/useApi';
import { settingsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';

interface GoogleId {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, string | number>) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

let script: Promise<GoogleId> | null = null;

/** Loads Google Identity Services once; a failed load can be retried. */
function loadGoogle() {
  return (script ??= new Promise<GoogleId>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = 'https://accounts.google.com/gsi/client?hl=vi';
    el.async = true;
    el.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('GIS unavailable')));
    el.onerror = () => reject(new Error('GIS blocked'));
    document.head.appendChild(el);
  }).catch((e) => {
    script = null;
    throw e;
  }));
}

export function GoogleSignIn({ mode, onSuccess }: { mode: 'signin' | 'signup'; onSuccess: () => void }) {
  const loginGoogle = useAuth((s) => s.loginGoogle);
  const { data: settings } = useApi(() => settingsApi.get(), []);
  const clientId = settings?.googleClientId;
  const buttonRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Set when the Google email already belongs to a password account that must be confirmed first.
  const [linking, setLinking] = useState<string | null>(null);
  const [password, setPassword] = useState('');

  const submit = async (credential: string, pass?: string) => {
    setLoading(true);
    setError('');
    try {
      const u = await loginGoogle(credential, pass);
      toast.success(`Xin chào ${u.name}! 🐾`);
      onSuccess();
    } catch (e) {
      if (axios.isAxiosError(e) && e.response?.status === 428) setLinking(credential);
      else setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  // Google keeps the callback from initialize(), so route it through a ref to always run the latest one.
  const submitRef = useRef(submit);
  submitRef.current = submit;

  useEffect(() => {
    if (!clientId || linking) return;
    let cancelled = false;
    let observer: ResizeObserver | undefined;
    loadGoogle()
      .then((id) => {
        const el = buttonRef.current;
        if (cancelled || !el) return;
        id.initialize({ client_id: clientId, callback: (r) => void submitRef.current(r.credential) });
        // Google's button has a fixed pixel width, so redraw it whenever the card changes size.
        let drawn = 0;
        observer = new ResizeObserver(() => {
          const width = Math.min(400, Math.max(200, Math.floor(el.clientWidth)));
          if (width === drawn) return;
          drawn = width;
          el.replaceChildren();
          id.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: mode === 'signup' ? 'signup_with' : 'signin_with', width, locale: 'vi' });
        });
        observer.observe(el);
      })
      .catch(() => !cancelled && setError('Không tải được đăng nhập Google. Hãy kiểm tra mạng hoặc tiện ích chặn quảng cáo.'));
    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [clientId, linking, mode]);

  if (!settings) return null;
  if (!clientId) {
    // Only developers see this; visitors just get the normal form until Google sign-in is configured.
    return import.meta.env.DEV ? <p className="rounded-2xl bg-amber-500/10 p-3 text-center text-xs">Đăng nhập Google chưa bật: thêm <code>GOOGLE_CLIENT_ID</code> vào backend/.env rồi khởi động lại backend.</p> : null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs text-brand-100/80"><span className="h-px flex-1 bg-brand-500/20" />hoặc<span className="h-px flex-1 bg-brand-500/20" /></div>
      {linking ? (
        <form onSubmit={(e: FormEvent) => { e.preventDefault(); void submit(linking, password); }} className="space-y-3">
          <p className="text-sm">Email Google này đã có tài khoản DichVuPet. Nhập mật khẩu của tài khoản đó một lần để liên kết.</p>
          <Input label="Mật khẩu DichVuPet" type="password" required autoFocus autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="flex gap-3">
            <Button type="button" variant="glass" disabled={loading} onClick={() => { setLinking(null); setPassword(''); setError(''); }}>Hủy</Button>
            <Button type="submit" className="flex-1" disabled={loading} loading={loading}>Liên kết và đăng nhập</Button>
          </div>
        </form>
      ) : (
        <div ref={buttonRef} aria-busy={loading} className={`flex min-h-11 w-full min-w-0 justify-center overflow-hidden ${loading ? 'pointer-events-none opacity-50' : ''}`} />
      )}
      {error && <p role="alert" className="rounded-xl bg-rose-500/20 px-3 py-2 text-sm text-rose-100">{error}</p>}
    </div>
  );
}
