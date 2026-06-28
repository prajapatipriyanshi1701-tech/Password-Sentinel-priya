import { useState } from "react";
import { ShieldCheck } from "lucide-react";

const GATE_KEY = "passcheck_unlocked";
const GATE_PASSWORD = "Ya";

export function useGate() {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(GATE_KEY) === "1"
  );

  function unlock() {
    sessionStorage.setItem(GATE_KEY, "1");
    setUnlocked(true);
  }

  return { unlocked, unlock };
}

export function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (value === GATE_PASSWORD) {
      onUnlock();
    } else {
      setError(true);
      setValue("");
    }
  }

  return (
    <div className="dark min-h-screen w-full flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-sm mx-auto px-6">
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <ShieldCheck className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">PassCheck</h1>
          <p className="text-muted-foreground text-sm text-center">
            Enter the password to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            data-testid="input-gate-password"
            type="password"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(false); }}
            placeholder="Password"
            autoFocus
            className="w-full rounded-lg border border-border bg-input px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {error && (
            <p className="text-destructive text-xs text-center" data-testid="text-gate-error">
              Incorrect password
            </p>
          )}
          <button
            data-testid="button-gate-submit"
            type="submit"
            className="w-full rounded-lg bg-primary text-primary-foreground py-3 text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  );
}
