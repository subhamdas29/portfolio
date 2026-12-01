import { Fragment } from "react";
import { profile, marquee, now, stats, projects, commits } from "@/lib/content";
import Interactions from "./Interactions";
import { getActivity } from "@/lib/github";

export const revalidate = 3600; // refresh the GitHub activity box hourly

function MarqueeRun() {
  return (
    <span>
      {marquee.map((m, i) => (
        <Fragment key={i}>
          {i % 2 ? <span className="m">{m}</span> : m} <i>✦</i>{" "}
        </Fragment>
      ))}
    </span>
  );
}

export default async function Home() {
  const activity = await getActivity("subhamdas29");
  const monthOf = (d: string) => new Date(d + "T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" }).toLowerCase();
  return (
    <>
      <div className="paper-bg" aria-hidden="true" />

      {/* ================= NAV ================= */}
      <header className="nav" id="nav">
        <div className="wrap">
          <a href="#top" className="logo">subham.das<span className="caret" /></a>
          <nav className="nav-links">
            <a href="#about"><span>01</span> about</a>
            <a href="#work"><span>02</span> work</a>
            <a href="#log"><span>03</span> log</a>
            <a href="#stack"><span>04</span> stack</a>
            <a href="#contact"><span>05</span> say hi</a>
          </nav>
          <div className="status"><i className="dot" /><span>open to work</span><span className="sep t">·</span><span className="t" id="clock">--:--</span></div>
        </div>
      </header>

      <div className="gutter" id="gutter" aria-hidden="true" />

      <main id="main">
        {/* ================= HERO ================= */}
        <section className="hero" id="top" data-sec="hi">
          <div className="wrap">
            <div>
              <div className="prompt"><span className="path">~/subham</span> $ <span className="typed" id="typed" /></div>
              <h1>
                <span className="line"><span>{profile.first}</span></span>
                <span className="line"><span>{profile.last}<span className="amp">.</span></span></span>
              </h1>
              <p className="lede">
                Backend engineer who builds systems that feel <em>alive</em> —{" "}
                <span className="hl">event-driven, fault-tolerant, and a little bit playful.</span>{" "}
                I like the part where a whiteboard diagram becomes something that survives real traffic.
              </p>
              <div className="cta-row">
                <a className="btn btn-dark" href="#work">see the work <kbd>↓</kbd></a>
                <a className="btn btn-ghost" href="#contact">get in touch</a>
              </div>
              <div className="hero-meta">
                <div><b>Currently</b>Open to SDE roles</div>
                <div><b>Focus</b>Backend · distributed systems</div>
                <div><b>Based in</b>{profile.location} · <span id="tz">IST</span></div>
              </div>
            </div>

            <div className="lanyard-stage" aria-label="ID card — drag it">
              <div className="lanyard" id="lanyard">
                <div className="strap" />
                <div className="clip" />
                <div className="idcard" id="idcard">
                  <div className="sheen" />
                  <div className="head"><span>DEV·PASS / 2026</span><span className="chip" /></div>
                  <div className="photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/assets/personalpic.jpg" alt={`Portrait of ${profile.name}`} draggable={false} />
                    <div className="scan" />
                  </div>
                  <div className="who">
                    <div className="name">{profile.name}</div>
                    <div className="role">{"// backend engineer"}</div>
                  </div>
                  <div className="fields">
                    <div><span>ACCESS</span><b>ALL SERVICES</b></div>
                    <div><span>CLEARANCE</span><b>CURIOUS</b></div>
                    <div><span>LEETCODE</span><b>1580</b></div>
                    <div><span>BUGS</span><b>SQUASHED</b></div>
                  </div>
                  <div className="barcode" />
                </div>
              </div>
              <div className="drag-hint">grab the card. fling it.</div>
            </div>
          </div>
        </section>

        {/* ================= MARQUEE ================= */}
        <div className="marquee" aria-hidden="true">
          <div className="track"><MarqueeRun /><MarqueeRun /></div>
        </div>

        {/* ================= ABOUT ================= */}
        <section className="sec" id="about" data-sec="about">
          <div className="wrap">
            <div className="sec-head reveal">
              <div>
                <div className="sec-tag"><b>01</b> about</div>
                <h2>A little <em>context</em>.</h2>
              </div>
              <p>{"// the short version, in boxes. hover around — some of them are paying attention."}</p>
            </div>

            <div className="bento">
              <div className="tile t-intro">
                <div className="lbl"><span>readme.md</span><span>~ 40s read</span></div>
                <p>
                  I build <em>backends</em> — the event buses, sagas and sockets underneath the interface. I care about what happens when things go wrong: a crashed orchestrator, a duplicate message, a <em>5,000 req/s</em> spike. Lately: Kafka, Redis, and NLP pipelines.
                </p>
                <div className="sig"><span className="tag">event-driven</span><span className="tag">system design</span><span className="tag">nlp tinkerer</span><span className="tag">team lead</span></div>
              </div>

              <div className="tile semi t-globe">
                <div className="lbl"><span>whereabouts</span><span id="globe-lon">88°E</span></div>
                <pre id="globe" aria-hidden="true" />
                <div className="loc"><b>West Bengal, IN</b><span id="local-time">--:--</span></div>
              </div>

              {stats.map((s) => (
                <div key={s.label} className={`tile t-stat${s.light ? " light" : ""}`}>
                  <div className="lbl"><span>{s.label}</span><span>{s.tag}</span></div>
                  <div className="num"><span data-count={s.value} data-plain="1">0</span>{s.suffix ? <small>{s.suffix}</small> : null}</div>
                </div>
              ))}

              <div className="tile semi t-now">
                <div className="lbl"><span>now.txt</span><span>updated dec 2026</span></div>
                <ul>
                  {now.map((n, i) => (
                    <li key={i}><span>{n.k}</span><b>{n.v}{n.hot ? <> <i>↗</i></> : null}</b></li>
                  ))}
                </ul>
              </div>

              <div className="tile t-heat">
                <div className="lbl">
                  <a href={profile.github} target="_blank" rel="noreferrer">github · last 26 weeks ↗</a>
                  <span id="heat-total">{activity ? `${activity.total.toLocaleString("en")} contributions` : "—"}</span>
                </div>
                <div className="heat" id="heat">
                  {activity?.weeks.flat().map((d, i) =>
                    d ? (
                      <i key={i} data-l={0} data-target={d.level} title={`${d.count || "No"} contribution${d.count === 1 ? "" : "s"} on ${d.date}`} />
                    ) : (
                      <i key={i} className="pad" />
                    )
                  )}
                </div>
                <div className="foot">
                  <span>{activity ? monthOf(activity.from) : "jun"}</span>
                  <span>less <b style={{ color: "var(--ember)" }}>▪▪▪</b> more</span>
                  <span>{activity ? monthOf(activity.to) : "dec"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= WORK ================= */}
        <section className="sec" id="work" data-sec="work">
          <div className="wrap">
            <div className="sec-head reveal">
              <div>
                <div className="sec-tag"><b>02</b> selected work</div>
                <h2>Things I&apos;ve <em>built</em>.</h2>
              </div>
              <p>{"// tilt them. click to flip — there's a terminal on the back of every one."}</p>
            </div>

            <div className="projects">
              {projects.map((p, i) => {
                const num = String(i + 1).padStart(2, "0");
                return (
                  <div key={p.id} className={`card-scene enter${i === 0 ? " wide" : ""}`}>
                    <div className="card" data-art={p.art} tabIndex={0}>
                      <div className="face front">
                        <pre className="art" />
                        <div className="glare" />
                        <div className="big-num">{num}</div>
                        <div className="content">
                          <div className="top">
                            <span className="idx"><b>{num}</b> / {i === 0 ? "featured · " : ""}{p.kind} · {p.year}</span>
                            <span className="badge"><i />{p.badge}</span>
                          </div>
                          <div>
                            <h3>{p.title[0]}<em>{p.title[1]}</em></h3>
                            <p className="desc">{p.desc}</p>
                          </div>
                          <div className="bottom">
                            <div className="chips">{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
                            <span className="flip-btn">flip</span>
                          </div>
                        </div>
                      </div>
                      <div className="face back">
                        <button className="close">esc ✕</button>
                        <h4>{p.title.join("").toLowerCase()}</h4>
                        <div className="term">
                          <div><span className="c">$</span> {p.back.cmd}</div>
                          {p.back.lines.map((l, j) => (
                            <div key={j} className={l.c} style={l.t.startsWith("//") ? { marginTop: 10 } : undefined}>{l.t}</div>
                          ))}
                        </div>
                        <div className="links">
                          {p.links.map((l) => (
                            <a key={l.label} className={l.primary ? undefined : "o"} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{l.label}</a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= LOG ================= */}
        <section className="sec" id="log" data-sec="log">
          <div className="wrap">
            <div className="sec-head reveal">
              <div>
                <div className="sec-tag"><b>03</b> experience</div>
                <h2>The commit <em>history</em>.</h2>
              </div>
              <p>{"// hover a commit to expand it. force-push not permitted."}</p>
            </div>

            <div className="window reveal">
              <div className="bar"><i /><i /><i /><span>~/subham — git log --graph</span></div>
              <div className="gitlog">
                <div className="cmd"><b>$</b> git log --graph --oneline --decorate career</div>
                {commits.map((c) => (
                  <div key={c.hash} className={`commit${c.open ? " open" : ""}`}>
                    <div className="graph">*</div>
                    <div className="row">
                      <span className="hash">{c.hash}</span>
                      {c.ref ? <span className={`ref${c.head ? " head" : ""}`}>{c.ref}</span> : null}
                      <span className="msg">{c.msg}</span>
                      <span className="when">{c.when}</span>
                    </div>
                    <div className="detail"><div><p>{c.detail}</p></div></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= STACK ================= */}
        <section className="sec" id="stack" data-sec="stack">
          <div className="wrap">
            <div className="sec-head reveal">
              <div>
                <div className="sec-tag"><b>04</b> stack</div>
                <h2>Tools of the <em>trade</em>.</h2>
              </div>
              <p>{"// this keyboard works. try typing K, R, T or Y on yours."}</p>
            </div>
            <div className="kb-wrap">
              <div className="keyboard" id="keyboard">
                <div className="lcd"><span id="lcd">&gt; press a key_</span><span className="hint">[ hover · click · type ]</span></div>
                <div className="keys" id="keys" />
              </div>
            </div>
          </div>
        </section>

        {/* ================= CONTACT ================= */}
        <section className="contact" id="contact" data-sec="say hi">
          <div className="wrap">
            <div className="sec-tag reveal"><b>05</b> say hi</div>
            <h2 className="reveal">Let&apos;s build<br />something <em>resilient</em>.</h2>

            <div className="contact-grid">
              <div className="links-list reveal">
                <a href={`mailto:${profile.email}`}>Email <span>{profile.email}</span></a>
                <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span>{profile.githubHandle}</span></a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>{profile.linkedinHandle}</span></a>
                <a href={profile.resume}>Résumé <span>pdf · 1 page</span></a>
              </div>

              <div className="window shell reveal">
                <div className="bar"><i /><i /><i /><span>guest@subham.das — zsh</span></div>
                <div className="out" id="out">
                  <div className="c">Last login: <span id="lastlogin" /> on ttys001</div>
                  <div>Welcome. Type <span className="k">help</span> to see what this can do.</div>
                </div>
                <div className="suggest">
                  <button data-cmd="help">help</button>
                  <button data-cmd="whoami">whoami</button>
                  <button data-cmd="email">email</button>
                  <button data-cmd="sudo hire subham">sudo hire subham</button>
                </div>
                <form id="shell-form" autoComplete="off">
                  <label htmlFor="shell-in">guest@subham ~ %</label>
                  <input id="shell-in" spellCheck={false} aria-label="terminal input" />
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <pre className="ground" id="ground" aria-hidden="true" />
          <div className="foot-row">
            <span>© 2026 <b>{profile.name}</b> · hand-built, no templates</span>
            <span>the critter&apos;s name is <b>miku</b>. please scroll gently.</span>
            <a href="#top">↑ back to top</a>
          </div>
        </div>
      </footer>

      {/* ================= MIKU ================= */}
      <div className="critter-layer" aria-hidden="true">
        <div className="rail" />
        <div className="rail-ticks" id="ticks" />
        <div className="thread" id="thread" />
        <div className="thread snap" id="thread-snap" style={{ height: 0 }} />
        <div className="critter" id="critter" title="this is miku. be nice.">
          <div className="body">
            <div className="stars" id="stars"><span>✦</span><span>★</span><span>✧</span><span>✦</span></div>
            <div className="screen" />
            <pre id="bit" />
            <pre className="prop left" id="prop" />
            <div className="bubble" id="bubble" />
          </div>
        </div>
      </div>

      <Interactions />
    </>
  );
}
