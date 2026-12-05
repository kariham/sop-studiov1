 "use client";

import { useMemo, useState } from "react";

type ScriptData = {
  title: string;
  summary: string;
  audience: string;
  duration: string;
  scenes: { heading: string; narration: string; visual: string; safety: string }[];
  criticalWarnings: string[];
  sourceGaps: string[];
};
type VideoData = { videoId: string; status: string; videoUrl?: string; captionedVideoUrl?: string; error?: string };

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [script, setScript] = useState<ScriptData | null>(null);
  const [rawScript, setRawScript] = useState("");
  const [title, setTitle] = useState("");
  const [avatarId, setAvatarId] = useState("");
  const [voiceId, setVoiceId] = useState("");
  const [busy, setBusy] = useState("");
  const [video, setVideo] = useState<VideoData | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"script" | "video">("script");

  const narration = useMemo(() => script?.scenes.map(s => s.narration).join("\n\n") ?? rawScript, [script, rawScript]);

  async function analyse() {
    if (!file) return;
    setBusy("analyse"); setError(""); setVideo(null);
    const form = new FormData(); form.append("file", file);
    try {
      const res = await fetch("/api/analyse", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analyse mislukt.");
      setScript(data.script); setTitle(data.script.title); setRawScript(data.script.scenes.map((s: ScriptData["scenes"][number]) => s.narration).join("\n\n"));
      setTab("script");
    } catch (e) { setError(e instanceof Error ? e.message : "Onbekende fout."); }
    finally { setBusy(""); }
  }

  async function generate() {
    if (!narration.trim()) return;
    setBusy("generate"); setError(""); setVideo(null);
    try {
      const res = await fetch("/api/video", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, script: narration, avatarId, voiceId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Video kon niet worden gestart.");
      setVideo({ videoId: data.videoId, status: data.status || "processing" });
      setTab("video");
    } catch (e) { setError(e instanceof Error ? e.message : "Onbekende fout."); }
    finally { setBusy(""); }
  }

  async function refreshVideo() {
    if (!video?.videoId) return;
    setBusy("status"); setError("");
    try {
      const res = await fetch(`/api/video/${encodeURIComponent(video.videoId)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Status ophalen mislukt.");
      setVideo({ videoId: video.videoId, status: data.status, videoUrl: data.videoUrl, captionedVideoUrl: data.captionedVideoUrl, error: data.error });
    } catch (e) { setError(e instanceof Error ? e.message : "Onbekende fout."); }
    finally { setBusy(""); }
  }

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brandMark">S</div><div><b>SOP STUDIO</b><small>AI TRAINING GENERATOR</small></div></div>
      <div className="navLabel">WERKOMGEVING</div>
      <div className="navItem active"><span>▤</span> Video maken</div>
      <div className="navItem"><span>▣</span> Mijn producties <em>1</em></div>
      <div className="navItem"><span>◈</span> Sjablonen</div>
      <div className="navLabel lower">BEHEER</div>
      <div className="navItem"><span>⚙</span> Instellingen</div>
      <div className="sidebarBottom"><div className="secure">● Veilige werkomgeving</div><small>Interne QHSE-tool · v1.0</small></div>
    </aside>
    <section className="content">
      <header className="topbar"><div><span className="crumb">Werkruimte</span><span className="slash">/</span><b>Nieuwe instructievideo</b></div><div className="topRight"><span className="statusDot"/> AI-omgeving actief <div className="userCircle">Q</div></div></header>
      <div className="page">
        <div className="headingRow"><div><div className="eyebrow">QHSE · STANDARD OPERATING PROCEDURES</div><h1>Maak een SOP-video</h1><p className="subhead">Zet een bestaande werkinstructie om naar een duidelijke training met AI-presentator.</p></div><div className="draftPill">● NIEUWE PRODUCTIE</div></div>
        <div className="steps"><div className="step done"><span>1</span><div><b>Document</b><small>Upload SOP</small></div></div><div className="stepLine"/><div className={`step ${script ? "done" : "current"}`}><span>2</span><div><b>Script</b><small>Controleren</small></div></div><div className="stepLine"/><div className={`step ${video?.videoId ? "current" : ""}`}><span>3</span><div><b>Video</b><small>Genereren</small></div></div></div>

        <div className="workspace">
          <div className="mainColumn">
            <section className="panel">
              <div className="panelHead"><div><div className="sectionNo">01 / BRONMATERIAAL</div><h2>Upload je SOP-document</h2><p>De AI gebruikt de inhoud als basis voor het videoscript.</p></div><span className="fileTypes">PDF · DOCX</span></div>
              <label className="dropzone">
                <input type="file" accept=".pdf,.docx" onChange={e => { setFile(e.target.files?.[0] || null); setError(""); }} />
                <div className="uploadIcon">↑</div><b>{file ? file.name : "Sleep je SOP hierheen of blader"}</b>
                <span>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB · klaar om te analyseren` : "Ondersteunde bestanden: PDF en Word (.docx) · max. 15 MB"}</span>
                <strong>Bestand kiezen</strong>
              </label>
              <div className="privacyNote"><span>ⓘ</span> Documenten worden alleen verwerkt voor deze aanvraag. Upload geen vertrouwelijke of persoonsgegevens zonder interne goedkeuring.</div>
              <button className="primary" onClick={analyse} disabled={!file || !!busy}>{busy === "analyse" ? <><i className="spinner"/> SOP wordt geanalyseerd…</> : "Analyseer SOP en maak script"} <span>→</span></button>
            </section>

            <section className="panel scriptPanel">
              <div className="panelHead"><div><div className="sectionNo">02 / INHOUD</div><h2>Videoscript controleren</h2><p>Controleer de inhoud vóór je de video laat renderen.</p></div><span className={`reviewPill ${script ? "ready" : ""}`}>{script ? "SCRIPT BESCHIKBAAR" : "WACHT OP DOCUMENT"}</span></div>
              {script ? <>
                <label className="fieldLabel">Videotitel</label><input className="textInput" value={title} onChange={e => setTitle(e.target.value)} />
                <div className="scriptMeta"><span>✦ {script.scenes.length} scènes</span><span>◷ {script.duration}</span><span>◎ {script.audience}</span></div>
                <div className="summaryBox"><b>Doel van de instructie</b><p>{script.summary}</p></div>
                {script.criticalWarnings.length > 0 && <div className="warningBox"><b>⚠ Kritieke veiligheidswaarschuwingen</b><ul>{script.criticalWarnings.map((w,i)=><li key={i}>{w}</li>)}</ul></div>}
                {script.sourceGaps.length > 0 && <div className="warningBox neutral"><b>Te verifiëren in de originele SOP</b><ul>{script.sourceGaps.map((w,i)=><li key={i}>{w}</li>)}</ul></div>}
                <label className="fieldLabel">Volledige gesproken tekst · bewerkbaar</label>
                <textarea className="scriptEditor" value={rawScript} onChange={e => setRawScript(e.target.value)} rows={12}/>
                <div className="sceneList"><b>Scène-indeling</b>{script.scenes.map((s,i)=><div className="scene" key={i}><span>{String(i+1).padStart(2,"0")}</span><div><b>{s.heading}</b><small>{s.visual}</small></div></div>)}</div>
              </> : <div className="emptyState"><div>✎</div><b>Je script verschijnt hier</b><span>Upload een SOP en start de analyse. Je kunt de tekst daarna nog aanpassen.</span></div>}
            </section>
          </div>

          <div className="rightColumn">
            <section className="panel presenterPanel">
              <div className="sectionNo">03 / AI-PRESENTATOR</div><h2>Presentator instellen</h2><p>Koppel een HeyGen-avatar en een Nederlandstalige stem.</p>
              <div className="avatarPreview"><div className="avatarSilhouette"><div className="avatarHead"/><div className="avatarBody"/></div><div className="avatarOverlay"><span>AI PRESENTER</span><b>Jouw digitale instructeur</b></div></div>
              <label className="fieldLabel">HeyGen Avatar ID</label><input className="textInput" placeholder="Vul je avatar_id in" value={avatarId} onChange={e=>setAvatarId(e.target.value)}/>
              <label className="fieldLabel">Nederlandse Voice ID</label><input className="textInput" placeholder="Vul je voice_id in" value={voiceId} onChange={e=>setVoiceId(e.target.value)}/>
              <div className="hint">Je vindt beschikbare avatar- en voice-ID's in je HeyGen-account. Gebruik een avatar waarvoor je de nodige gebruiksrechten hebt.</div>
              <div className="divider"/>
              <div className="optionRow"><div><b>Videoformaat</b><small>Geschikt voor schermen en SharePoint</small></div><span className="selectStatic">16:9 ▾</span></div>
              <div className="optionRow"><div><b>Resolutie</b><small>Full HD</small></div><span className="selectStatic">1080p</span></div>
              <div className="optionRow"><div><b>Ondertiteling</b><small>Via HeyGen-captionbestand</small></div><span className="onPill">AAN</span></div>
              <button className="primary generateBtn" onClick={generate} disabled={!narration.trim() || !avatarId.trim() || !voiceId.trim() || !!busy}>{busy === "generate" ? <><i className="spinner"/> Video wordt gestart…</> : "Genereer AI-video"} <span>✦</span></button>
              <small className="costNote">Videogeneratie kan credits/kosten bij HeyGen verbruiken.</small>
            </section>
            <section className="panel outputPanel">
              <div className="sectionNo">04 / RESULTAAT</div><h2>Video-output</h2>
              {!video ? <div className="videoPlaceholder"><div className="playIcon">▶</div><b>Nog geen video gegenereerd</b><span>Na het renderen verschijnt hier je instructievideo.</span></div> : <div className="videoResult"><div className="videoStatus"><span className="statusDot"/> {video.status}</div>{video.videoUrl ? <><video controls src={video.captionedVideoUrl || video.videoUrl}/><a className="downloadLink" href={video.captionedVideoUrl || video.videoUrl} target="_blank" rel="noreferrer">Video openen / downloaden ↗</a></> : <p>{video.error || "De video wordt verwerkt bij HeyGen."}</p>}<button className="secondary" onClick={refreshVideo} disabled={busy==="status"}>{busy==="status" ? "Status ophalen…" : "Status vernieuwen"}</button></div>}
            </section>
          </div>
        </div>
        {error && <div className="errorToast">⚠ {error}</div>}
        <footer> SOP STUDIO <span>·</span> AI ondersteunt het opstellen van trainingsmateriaal; de inhoud moet vóór publicatie worden gevalideerd door een bevoegde verantwoordelijke.</footer>
      </div>
    </section>
  </main>;
}
