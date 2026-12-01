import { useState } from "react";
import { Settings as SettingsIcon, RotateCcw, ShieldCheck, Database, Save } from "lucide-react";
import { useStore } from "@/store";
import { NICHE_LABELS, LANGUAGE_LABELS, PLATFORM_LABELS } from "@/engine/topics";
import type { Language, Niche, Platform } from "@/types";
import { Card, Button, Field, Chip } from "@/components/ui";

export function Settings() {
  const { state, setProfile, resetData } = useStore();
  const { profile } = state;

  const [niche, setNiche] = useState<Niche>(profile.niche);
  const [duration, setDuration] = useState(String(profile.preferredDurationSec));
  const [timezone, setTimezone] = useState(profile.timezone);
  const [location, setLocation] = useState(profile.audienceLocation);
  const [language, setLanguage] = useState<Language>(profile.audienceLanguage);
  const [bestTopics, setBestTopics] = useState(profile.bestTopics.join(", "));
  const [successfulHooks, setSuccessfulHooks] = useState(profile.successfulHooks.join(" | "));

  const save = () => {
    setProfile({
      ...profile,
      niche,
      nicheLabel: NICHE_LABELS[niche],
      preferredDurationSec: Number(duration) || 48,
      timezone,
      audienceLocation: location,
      audienceLanguage: language,
      bestTopics: bestTopics.split(",").map((s) => s.trim()).filter(Boolean),
      successfulHooks: successfulHooks.split("|").map((s) => s.trim()).filter(Boolean),
    });
  };

  const toggleAccount = (platform: Platform) => {
    const accounts = profile.connectedAccounts.map((a) =>
      a.platform === platform ? { ...a, connected: !a.connected } : a,
    );
    setProfile({ ...profile, connectedAccounts: accounts });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Card className="p-6">
        <div className="flex items-center gap-2">
          <SettingsIcon size={18} className="text-brand-300" />
          <h2 className="font-display text-xl font-bold tracking-tight text-white">
            Creator Profile
          </h2>
        </div>
        <p className="mt-1 text-sm text-white/50">
          These preferences personalize the prediction engine and posting
          recommendations as real data accumulates.
        </p>

        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Niche">
              <select className="select" value={niche} onChange={(e) => setNiche(e.target.value as Niche)}>
                {(Object.keys(NICHE_LABELS) as Niche[]).map((k) => (
                  <option key={k} value={k}>{NICHE_LABELS[k]}</option>
                ))}
              </select>
            </Field>
            <Field label="Preferred duration (sec)">
              <input className="input" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Time zone">
              <input className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="Asia/Kolkata" />
            </Field>
            <Field label="Audience location">
              <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="India" />
            </Field>
          </div>
          <Field label="Audience language">
            <select className="select" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((l) => (
                <option key={l} value={l}>{LANGUAGE_LABELS[l]}</option>
              ))}
            </select>
          </Field>
          <Field label="Best-performing topics" hint="Comma separated">
            <input className="input" value={bestTopics} onChange={(e) => setBestTopics(e.target.value)} />
          </Field>
          <Field label="Successful hooks" hint="Separate with |">
            <textarea className="input min-h-[70px]" value={successfulHooks} onChange={(e) => setSuccessfulHooks(e.target.value)} />
          </Field>
          <div className="flex justify-end">
            <Button variant="primary" onClick={save}>
              <Save size={15} /> Save preferences
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <Database size={18} className="text-cyan-300" />
          <h3 className="font-display text-lg font-semibold text-white">
            Connected Accounts
          </h3>
        </div>
        <p className="mt-1 text-xs text-white/50">
          Toggle authorization for supported platforms. Real metric imports
          require authorized API access — manual entry always works.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {profile.connectedAccounts.map((a) => (
            <div
              key={a.platform}
              className={`flex items-center justify-between rounded-xl border p-3 ${
                a.connected ? "border-emerald-400/25 bg-emerald-500/5" : "border-white/8 bg-white/[0.02]"
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${a.connected ? "bg-emerald-400" : "bg-white/20"}`} />
                <span className="text-sm font-medium text-white">{PLATFORM_LABELS[a.platform]}</span>
              </span>
              <Button
                variant={a.connected ? "ghost" : "primary"}
                className="text-[11px]"
                onClick={() => toggleAccount(a.platform)}
              >
                {a.connected ? "Disconnect" : "Connect"}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-amber-300" />
          <h3 className="font-display text-lg font-semibold text-white">
            Transparency & Data
          </h3>
        </div>
        <div className="mt-4 space-y-3 text-sm text-white/60">
          <p>
            <Chip tone="default" className="mr-2">Predictions</Chip>
            Viral Potential Scores are heuristic, directional estimates — not
            guaranteed outcomes. Calibrated probability estimates activate only
            after enough validated historical data.
          </p>
          <p>
            <Chip tone="default" className="mr-2">Trends</Chip>
            Trend scores are directional estimates. “Verified” topics reference a
            cited public source; “Estimate” topics are AI-generated assessments.
            No search volumes or popularity figures are invented.
          </p>
          <p>
            <Chip tone="default" className="mr-2">Privacy</Chip>
            No private platform analytics are accessed without authorized API
            access. All data stays in your browser.
          </p>
        </div>
        <div className="mt-5 flex items-center justify-between rounded-xl border border-rose-400/20 bg-rose-500/5 p-4">
          <div>
            <div className="font-display text-sm font-semibold text-white">
              Reset to sample data
            </div>
            <div className="text-xs text-white/45">
              Restores the initial demo state, clearing your changes.
            </div>
          </div>
          <Button variant="ghost" className="border-rose-400/30 text-rose-300 hover:bg-rose-500/10" onClick={resetData}>
            <RotateCcw size={15} /> Reset
          </Button>
        </div>
      </Card>
    </div>
  );
}
