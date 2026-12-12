import ParticleField from "./ParticleField";
import Icon from "./components/Icon";
import { useEffect, useState } from "react";

function Links() {
  const [{ status, previous }, setFeedback] = useState({
    status: "",
    previous: null,
  });
  function setStatus(next) {
    setFeedback((current) =>
      current.status === next
        ? current
        : { status: next, previous: current.status },
    );
  }
  const hint = "@sysfab · Click to copy";
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 3000);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText("sysfab");
      setStatus("Copied!");
    } catch {
      setStatus("Copy manually: sysfab");
    }
  }
  return (
    <nav aria-label="Profile links">
      <a
        href="https://github.com/sysfab"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="github" />
        <strong>
          GitHub<small>See my projects</small>
        </strong>
        <Arrow />
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy Discord username sysfab"
      >
        <Icon name="discord" />
        <strong>
          Discord
          <small aria-live="polite" aria-atomic="true">
            {previous !== null && (
              <span key={previous} aria-hidden="true" className="outgoing">
                {previous || hint}
              </span>
            )}
            <span
              key={status}
              className={previous === null ? undefined : "incoming"}
            >
              {status || hint}
            </span>
          </small>
        </strong>
        <svg
          className="end"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <rect x="8" y="8" width="12" height="13" rx="2" />
          <path d="M5 16H4Q3 16 3 15V5Q3 3 5 3H14Q16 3 16 5" />
        </svg>
      </button>
      <a
        href="https://donatello.to/sysfab"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="heart" />
        <strong>
          Support me<small>Donate via Donatello</small>
        </strong>
        <Arrow />
      </a>
    </nav>
  );
}
function Arrow() {
  return (
    <svg
      className="end"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M5 19L19 5M5 5H19V19" />
    </svg>
  );
}
export default function App() {
  return (
    <main>
      <ParticleField />
      <h1>sysfab</h1>
      <Links />
    </main>
  );
}
