import { useEffect, useRef, useState } from "react";
import Icon from "./components/Icon";
import Wires from "./components/Wires";

function Arrow() {
  return (
    <svg className="end" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19L19 5M5 5H19V19" />
    </svg>
  );
}

function Discord() {
  const [status, setStatus] = useState("");
  const timer = useRef();
  const copied = status === "Copied!";

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText("sysfab");
      setStatus("Copied!");
    } catch {
      setStatus("Copy manually: sysfab");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 3000);
  }

  return (
    <button
      type="button"
      className={`node discord${copied ? " copied" : ""}`}
      onClick={copy}
      aria-label="Copy Discord username sysfab"
    >
      <Icon name="discord" />
      <strong>
        Discord
        <small aria-live="polite" aria-atomic="true">
          <span key={status}>{status || "@sysfab · Click to copy"}</span>
        </small>
      </strong>
      {copied ? (
        <Icon name="check" className="end" />
      ) : (
        <svg className="end" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8" y="8" width="12" height="13" rx="2" />
          <path d="M5 16H4Q3 16 3 15V5Q3 3 5 3H14Q16 3 16 5" />
        </svg>
      )}
    </button>
  );
}

export default function App() {
  return (
    <main>
      <div className="schematic">
        <header className="node">
          <h1>sysfab</h1>
          <p>fab. fab? fab!</p>
        </header>
        <nav aria-label="Profile links">
          <a
            className="node github"
            href="https://github.com/sysfab"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="github" />
            <strong>GitHub<small>See my projects</small></strong>
            <Arrow />
          </a>
          <Discord />
          <a
            className="node support"
            href="https://donatello.to/sysfab"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="heart" />
            <strong>Support me<small>Donate via Donatello</small></strong>
            <Arrow />
          </a>
        </nav>
        <Wires />
      </div>
    </main>
  );
}
