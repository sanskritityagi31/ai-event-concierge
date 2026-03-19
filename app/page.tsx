"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./page.module.css";

type Proposal = {
  id: string | null;
  created_at: string;
  user_query: string;
  venue_name: string;
  location: string;
  estimated_cost: string;
  why_it_fits: string;
  highlights?: string[];
  venue_type?: string;
  headcount?: number | null;
  duration?: string | null;
  budget?: string | null;
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState<Proposal | null>(null);
  const [history, setHistory] = useState<Proposal[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState("");
  const [charCount, setCharCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (Array.isArray(data)) setHistory(data);
    } catch {
      console.error("Failed to fetch history");
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;
    setLoading(true);
    setError("");
    setCurrent(null);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setCurrent(data);
        setHistory((prev) => [data, ...prev.filter((h) => h.id !== data.id)]);
        setTimeout(() => {
          resultRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 100);
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuery(e.target.value);
    setCharCount(e.target.value.length);
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    }
  };

  const loadFromHistory = (item: Proposal) => {
    setCurrent(item);
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const examples = [
    "A 10-person leadership retreat in the mountains for 3 days with a $4k budget",
    "Annual company offsite for 50 people near a beach, 2 days, $15k budget",
    "Intimate product team workshop for 8, urban setting, 1 day, under $2k",
  ];

  return (
    <div className={styles.page}>
      <div className={styles.orb1} />
      <div className={styles.orb2} />

      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>✦</span>
          <span className={styles.logoText}>Concierge</span>
        </div>
        <nav className={styles.nav}>
          <span className={styles.navTag}>AI Event Planner</span>
        </nav>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <p className={styles.heroEyebrow}>Powered by Gemini AI</p>
          <h1 className={styles.heroTitle}>
            Plan your perfect
            <br />
            <em>corporate event</em>
          </h1>
          <p className={styles.heroSub}>
            Describe your event in plain language. Get a curated venue proposal
            instantly.
          </p>
        </section>

        <section className={styles.searchSection}>
          <form onSubmit={handleSubmit} className={styles.searchForm}>
            <div className={styles.inputWrapper}>
              <textarea
                ref={textareaRef}
                className={styles.textarea}
                placeholder="Describe your event... e.g. A 20-person sales kickoff in New York for 2 days with a $8k budget"
                value={query}
                onChange={handleQueryChange}
                rows={2}
                maxLength={500}
                disabled={loading}
              />
              <div className={styles.inputFooter}>
                <span className={styles.charCount}>{charCount}/500</span>
                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={loading || !query.trim()}
                >
                  {loading ? (
                    <span className={styles.btnLoading}>
                      <span className={styles.spinner} />
                      Planning...
                    </span>
                  ) : (
                    <span>Find Venues</span>
                  )}
                </button>
              </div>
            </div>
          </form>

          <div className={styles.examples}>
            <span className={styles.examplesLabel}>Try:</span>
            {examples.map((ex, i) => (
              <button
                key={i}
                className={styles.exampleChip}
                onClick={() => {
                  setQuery(ex);
                  setCharCount(ex.length);
                }}
                disabled={loading}
              >
                {ex}
              </button>
            ))}
          </div>
        </section>

        {loading && (
          <section className={styles.loadingSection}>
            <div className={styles.loadingCard}>
              <div className={styles.loadingOrb} />
              <div className={styles.loadingText}>
                <p className={styles.loadingTitle}>AI is planning your event</p>
                <p className={styles.loadingDesc}>
                  Scouting venues, checking capacity, crunching budgets...
                </p>
              </div>
              <div className={styles.loadingDots}>
                <span />
                <span />
                <span />
              </div>
            </div>
          </section>
        )}

        {error && (
          <div className={styles.errorBanner}>
            <span>⚠</span> {error}
          </div>
        )}

        {current && !loading && (
          <section ref={resultRef} className={styles.resultSection}>
            <div className={styles.resultHeader}>
              <span className={styles.resultLabel}>✦ Venue Proposal</span>
              <span className={styles.resultDate}>
                {formatDate(current.created_at)}
              </span>
            </div>
            <div className={styles.resultCard}>
              <div className={styles.resultCardInner}>
                <div className={styles.resultTop}>
                  {current.venue_type && (
                    <span className={styles.venueType}>
                      {current.venue_type}
                    </span>
                  )}
                  <h2 className={styles.venueName}>{current.venue_name}</h2>
                  <p className={styles.venueLocation}>
                    <span className={styles.locationPin}>◎</span>{" "}
                    {current.location}
                  </p>
                </div>

                <div className={styles.resultMeta}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaLabel}>Estimated Cost</span>
                    <span className={styles.metaValue}>
                      {current.estimated_cost}
                    </span>
                  </div>
                  {current.headcount && (
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Capacity</span>
                      <span className={styles.metaValue}>
                        {current.headcount} people
                      </span>
                    </div>
                  )}
                  {current.duration && (
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Duration</span>
                      <span className={styles.metaValue}>
                        {current.duration}
                      </span>
                    </div>
                  )}
                </div>

                <div className={styles.whyFits}>
                  <span className={styles.whyLabel}>Why it fits</span>
                  <p className={styles.whyText}>{current.why_it_fits}</p>
                </div>

                {current.highlights && current.highlights.length > 0 && (
                  <div className={styles.highlights}>
                    <span className={styles.whyLabel}>Highlights</span>
                    <ul className={styles.highlightsList}>
                      {current.highlights.map((h, i) => (
                        <li key={i} className={styles.highlightItem}>
                          <span className={styles.highlightDot}>✦</span> {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className={styles.queryEcho}>
                  <span className={styles.queryLabel}>Your request</span>
                  <p className={styles.queryText}>{current.user_query}</p>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className={styles.historySection}>
          <div className={styles.historyHeader}>
            <h2 className={styles.historyTitle}>Previous Searches</h2>
            {history.length > 0 && (
              <span className={styles.historyCount}>
                {history.length} proposals
              </span>
            )}
          </div>

          {historyLoading ? (
            <div className={styles.historyLoading}>
              {[1, 2, 3].map((i) => (
                <div key={i} className={styles.skeletonCard} />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyIcon}>◌</p>
              <p className={styles.emptyText}>
                No searches yet. Try your first event above.
              </p>
            </div>
          ) : (
            <div className={styles.historyGrid}>
              {history.map((item, i) => (
                <button
                  key={item.id || i}
                  className={`${styles.historyCard} ${current?.id === item.id ? styles.historyCardActive : ""}`}
                  onClick={() => loadFromHistory(item)}
                >
                  <div className={styles.historyCardTop}>
                    {item.venue_type && (
                      <span className={styles.historyType}>
                        {item.venue_type}
                      </span>
                    )}
                    <span className={styles.historyDate}>
                      {formatDate(item.created_at)}
                    </span>
                  </div>
                  <p className={styles.historyVenue}>{item.venue_name}</p>
                  <p className={styles.historyLocation}>{item.location}</p>
                  <p className={styles.historyCost}>{item.estimated_cost}</p>
                  <p className={styles.historyQuery}>{item.user_query}</p>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className={styles.footer}>
        <p>
          Built for Louder · AI Event Concierge · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
