"use client";

import { useMemo, useState } from "react";

type Tool = "summarize" | "rewrite" | "generate";

type ActionResponse = {
  ok: boolean;
  output?: string;
  settlement?: {
    mode: string;
    status: string;
    amount: number;
    asset: string;
    txId: string;
    settledAt: string;
    wallet?: string;
    treasury?: string;
  };
  error?: string;
};

const presets: Record<Tool, { title: string; price: number; prompt: string; description: string }> = {
  summarize: {
    title: "Summarize",
    price: 0.03,
    prompt: "Explain what blockchain is in simple terms.",
    description: "Turn long text into a short, clear summary.",
  },
  rewrite: {
    title: "Rewrite",
    price: 0.04,
    prompt: "Rewrite this sentence in a clearer, more polished way: Mushee Flow lets users fund once and pay for AI actions instantly.",
    description: "Improve tone, clarity, and structure.",
  },
  generate: {
    title: "Generate",
    price: 0.06,
    prompt: "Write a short pitch for Mushee Flow and why it fits Yellow mainnet.",
    description: "Create new copy from a direct prompt.",
  },
};

export default function DemoPage() {
  const [tool, setTool] = useState<Tool>("summarize");
  const [prompt, setPrompt] = useState(presets.summarize.prompt);
  const [wallet, setWallet] = useState("");
  const [price, setPrice] = useState(String(presets.summarize.price));
  const [response, setResponse] = useState("Your AI response appears here after a paid action runs.");
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<ActionResponse["settlement"][]>([]);
  const [error, setError] = useState("");
  const [sessionId] = useState(() => `sess_${Math.random().toString(36).slice(2)}`);

  const spent = useMemo(() => transactions.reduce((sum, tx) => sum + (tx?.amount || 0), 0), [transactions]);
  const balance = Math.max(10 - spent, 0).toFixed(2);

  function selectTool(nextTool: Tool) {
    setTool(nextTool);
    setPrompt(presets[nextTool].prompt);
    setPrice(String(presets[nextTool].price));
    setError("");
  }

  async function runAction() {
    setLoading(true);
    setError("");
    setResponse("Running action...");

    try {
      const res = await fetch("/api/demo/charge-and-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: tool,
          prompt,
          price: Number(price),
          sessionId,
          wallet,
        }),
      });

      const data = (await res.json()) as ActionResponse;

      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Action failed.");
      }

      setResponse(data.output || "No response returned.");
      if (data.settlement) {
        setTransactions((prev) => [data.settlement!, ...prev]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      setResponse("No result returned.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <div className="container">
        <nav className="nav">
          <div className="brand">Mushee <span>Flow</span></div>
          <div className="actions">
            <a className="button secondary" href="/">Home</a>
            <button className="button secondary" onClick={() => {
              setTransactions([]);
              setResponse("Your AI response appears here after a paid action runs.");
              setError("");
            }}>Reset</button>
            <button className="button primary" onClick={runAction} disabled={loading}>{loading ? "Running..." : "Run action →"}</button>
          </div>
        </nav>

        <section className="hero" style={{ paddingTop: 20 }}>
          <h1 style={{ fontSize: "56px" }}>Pay per AI action with a clean Yellow-native dashboard.</h1>
          <p>Create a session, fund your flow, run AI actions, and inspect settlement feedback in one simple reviewer-friendly experience.</p>
        </section>

        <section className="grid3">
          <div className="card stat">
            <div className="label">Balance</div>
            <div className="value">{balance} ytest.usd</div>
            <div className="sub">Prefunded locally for quick testing</div>
          </div>
          <div className="card stat">
            <div className="label">Spent</div>
            <div className="value">{spent.toFixed(2)} ytest.usd</div>
            <div className="sub">Only settled actions count here</div>
          </div>
          <div className="card stat">
            <div className="label">Transactions</div>
            <div className="value">{transactions.length}</div>
            <div className="sub">Latest usage and settlement events</div>
          </div>
        </section>

        <section className="demoWrap">
          <div className="panel">
            <div className="row">
              <div className="panelTitle">Choose an action</div>
              <div className="badge">Price {price}</div>
            </div>

            <div className="toolGrid">
              {(Object.keys(presets) as Tool[]).map((key) => (
                <button key={key} className={`toolCard ${tool === key ? "active" : ""}`} onClick={() => selectTool(key)}>
                  <div className="badge">{presets[key].price.toFixed(2)} ytest.usd</div>
                  <h3>{presets[key].title}</h3>
                  <p>{presets[key].description}</p>
                </button>
              ))}
            </div>

            <label className="label">Wallet address for sandbox or mainnet</label>
            <input className="input" placeholder="Optional wallet address" value={wallet} onChange={(e) => setWallet(e.target.value)} />

            <label className="label">Prompt</label>
            <textarea className="textarea" value={prompt} onChange={(e) => setPrompt(e.target.value)} />

            {error ? <p style={{ color: "#ff8f8f" }}>{error}</p> : null}

            <div className="panel" style={{ marginTop: 16, padding: 16 }}>
              <div className="label" style={{ marginTop: 0 }}>Response</div>
              <div className="responseBox">{response}</div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 18 }}>
            <div className="panel">
              <div className="row">
                <div className="panelTitle">Session details</div>
                <div className="badge">demo</div>
              </div>
              <div className="kv">
                <div className="kvItem"><div className="kvLabel">Session id</div><div className="kvValue">{sessionId}</div></div>
                <div className="kvItem"><div className="kvLabel">Wallet</div><div className="kvValue">{wallet || "Not connected yet"}</div></div>
                <div className="kvItem"><div className="kvLabel">Treasury</div><div className="kvValue">{process.env.NEXT_PUBLIC_MUSHEE_TREASURY_ADDRESS || "Not set"}</div></div>
                <div className="kvItem"><div className="kvLabel">Settlement mode</div><div className="kvValue">Local simulation</div></div>
              </div>
            </div>

            <div className="panel">
              <div className="panelTitle">Settlement log</div>
              <div className="log">
                {transactions.length === 0 ? (
                  <div className="logItem note">No transactions yet. Run one of the actions to generate usage and settlement feedback.</div>
                ) : (
                  transactions.map((tx) => (
                    <div key={tx?.txId} className="logItem">
                      <div><strong>{tx?.amount.toFixed(2)} {tx?.asset}</strong> · {tx?.status}</div>
                      <div className="note">{tx?.txId}</div>
                      <div className="note">{tx?.settledAt}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
