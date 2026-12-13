"use client";

import { useState, type ReactNode } from "react";
import { FilterSelect, PageHeader, Panel, Tag } from "@/components/common/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ANALYSTS } from "@/data/mock";
import { useStore, type Settings } from "@/store";

/** Edits a draft of one settings group and saves it explicitly. */
function Group<K extends keyof Settings>({
  name, title, simulated, children, validate,
}: {
  name: K; title: string; simulated?: string; validate?: (draft: Settings[K]) => string | undefined;
  children: (draft: Settings[K], set: (patch: Partial<Settings[K]>) => void) => ReactNode;
}) {
  const saved = useStore((s) => s.settings[name]);
  const [draft, setDraft] = useState(saved);
  const [status, setStatus] = useState("");
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const error = validate?.(draft);
  return (
    <Panel title={title} description={simulated ?? "Stored in this browser"} actions={simulated && <Tag color="#d9a21b">Simulated, no integration</Tag>}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (error) return;
          useStore.getState().updateSettings({ [name]: draft } as Partial<Settings>);
          setStatus("Settings saved");
        }}
        className="max-w-xl space-y-3"
      >
        {children(draft, (patch) => { setDraft({ ...draft, ...patch }); setStatus(""); })}
        {error && <p role="alert" className="text-critical">{error}</p>}
        <div className="flex items-center gap-3 pt-1">
          <Button type="submit" disabled={!dirty || !!error}>Save changes</Button>
          <Button type="button" variant="ghost" disabled={!dirty} onClick={() => setDraft(saved)}>Discard</Button>
          <span role="status" className="text-xs text-success">{status}</span>
        </div>
      </form>
    </Panel>
  );
}

function Text({ label, value, onChange, type = "text" }: { label: string; value: string | number; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="grid gap-1 text-xs text-muted-foreground">
      {label}
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="text-foreground" />
    </label>
  );
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-md border p-3">
      <span>
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

const TABS = ["Profile", "Workspace", "Risk thresholds", "Alerts", "Display", "Model", "Data sources", "Access control"];

export function SettingsView() {
  const reset = useStore((s) => s.resetDemo);
  const [tab, setTab] = useState(TABS[0]);
  // Remounts the forms after a reset so their drafts reload.
  const [version, setVersion] = useState(0);

  return (
    <>
      <PageHeader title="Settings" description="Preferences for this demo workspace." actions={<Button variant="destructive" onClick={() => { reset(); setVersion(version + 1); }}>Reset demo data</Button>} />
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))} key={version}>
        <TabsList className="h-auto! flex-wrap">
          {TABS.map((t) => <TabsTrigger key={t} value={t} className="px-3 py-1">{t}</TabsTrigger>)}
        </TabsList>

        <TabsContent value="Profile">
          <Group name="profile" title="User profile" validate={(d) => (!d.name.trim() ? "Enter your name." : !/^\S+@\S+\.\S+$/.test(d.email) ? "Enter a valid email address." : undefined)}>
            {(d, set) => (
              <>
                <Text label="Name" value={d.name} onChange={(name) => set({ name })} />
                <Text label="Email" type="email" value={d.email} onChange={(email) => set({ email })} />
                <Text label="Role" value={d.role} onChange={(role) => set({ role })} />
              </>
            )}
          </Group>
        </TabsContent>
        <TabsContent value="Workspace">
          <Group name="workspace" title="Workspace" validate={(d) => (!d.name.trim() ? "Enter a workspace name." : undefined)}>
            {(d, set) => (
              <>
                <Text label="Workspace name" value={d.name} onChange={(name) => set({ name })} />
                <p className="text-xs text-muted-foreground">All times are shown in UTC.</p>
              </>
            )}
          </Group>
        </TabsContent>
        <TabsContent value="Risk thresholds">
          <Group
            name="thresholds"
            title="Risk thresholds"
            validate={(d) => (d.medium > 0 && d.medium < d.high && d.high < d.critical && d.critical <= 100 ? undefined : "Use values from 1 to 100, with medium below high and high below critical.")}
          >
            {(d, set) => (
              <>
                <p className="text-muted-foreground">These change severity labels and counts on every page.</p>
                {(["critical", "high", "medium"] as const).map((level) => (
                  <Text key={level} label={`${level[0].toUpperCase()}${level.slice(1)} from`} type="number" value={d[level]} onChange={(v) => set({ [level]: Number(v) })} />
                ))}
              </>
            )}
          </Group>
        </TabsContent>
        <TabsContent value="Alerts">
          <Group name="alerts" title="Alert preferences">
            {(d, set) => (
              <>
                <Toggle label="Only notify for critical alerts" hint="Filters the notification center" checked={d.criticalOnly} onChange={(criticalOnly) => set({ criticalOnly })} />
                <Toggle label="Notify on assignment" checked={d.assignmentNotices} onChange={(assignmentNotices) => set({ assignmentNotices })} />
                <Toggle label="Daily digest email" hint="Simulated: no email is sent" checked={d.dailyDigest} onChange={(dailyDigest) => set({ dailyDigest })} />
              </>
            )}
          </Group>
        </TabsContent>
        <TabsContent value="Display">
          <Group name="display" title="Display preferences">
            {(d, set) => (
              <>
                <Toggle label="Compact tables" hint="Tighter rows in every table" checked={d.compactTables} onChange={(compactTables) => set({ compactTables })} />
                <Toggle label="Reduce motion" hint="Turns off interface animation" checked={d.reduceMotion} onChange={(reduceMotion) => set({ reduceMotion })} />
              </>
            )}
          </Group>
        </TabsContent>
        <TabsContent value="Model">
          <Group name="model" title="Model configuration" simulated="Interface only. No model runs.">
            {(d, set) => (
              <>
                <FilterSelect label="Active model" value={d.activeModel} onChange={(activeModel) => set({ activeModel })} options={["Graph neural network", "Gradient boosted trees", "Logistic regression"]} />
                <Toggle label="Re-score on new data" checked={d.autoRescore} onChange={(autoRescore) => set({ autoRescore })} />
              </>
            )}
          </Group>
        </TabsContent>
        <TabsContent value="Data sources">
          <Group name="sources" title="Data source configuration" simulated="Interface only. Nothing is connected.">
            {(d, set) => Object.entries(d).map(([source, on]) => <Toggle key={source} label={source} hint={on ? "Marked as enabled" : "Disabled"} checked={on} onChange={(v) => set({ [source]: v })} />)}
          </Group>
        </TabsContent>
        <TabsContent value="Access control">
          <Group name="access" title="Access control" simulated="Interface only. Roles are not enforced.">
            {(d, set) =>
              ANALYSTS.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                  <span>{a.name}</span>
                  <FilterSelect label="Role" value={d[a.id]} onChange={(role) => set({ [a.id]: role })} options={["Administrator", "Investigator", "Viewer"]} />
                </div>
              ))
            }
          </Group>
        </TabsContent>
      </Tabs>
    </>
  );
}
