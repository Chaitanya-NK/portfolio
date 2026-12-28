"use client";
import { useActionState, useRef } from "react";
import { updateProfile, type FormState } from "./actions";
import { Button } from "@/components/kinetic/button";
import { Input, Textarea } from "@/components/kinetic/input";
import { Card, CardHeader, CardTitle } from "@/components/kinetic/card";
import { FileUpload } from "@/components/admin/file-upload";
import { PronunciationEditor } from "@/components/admin/pronunciation-editor";
import { AiTextAssist, domField } from "@/components/admin/ai-assist";
import { aiBio, aiProfileMeta } from "@/app/admin/ai-actions";
import { UnsavedBar } from "@/components/admin/unsaved-bar";
import { useDirty } from "@/components/admin/use-dirty";
import { StatsEditor, SocialsEditor } from "@/components/admin/list-editors";

type P = Record<string, any>;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="flex flex-col gap-1 text-sm font-medium">{label}{children}</label>;
}

export function ProfileForm({ p }: { p: P }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, null);
  const form = useRef<HTMLFormElement>(null);
  const dirty = useDirty(form, state);
  return (
    <form ref={form} action={action} className="grid max-w-none items-start gap-6 xl:grid-cols-2">
      <Card className="xl:col-span-2">
        <CardHeader><CardTitle>Basics</CardTitle></CardHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name"><Input name="full_name" defaultValue={p.full_name ?? ""} /></Field>
          <Field label="Availability"><Input name="availability" defaultValue={p.availability ?? ""} /></Field>
          <div className="sm:col-span-2"><Field label="Headline"><Input name="headline" defaultValue={p.headline ?? ""} /></Field></div>
          <div className="sm:col-span-2"><Field label="Bio"><Textarea name="bio" rows={4} defaultValue={p.bio ?? ""} /></Field></div>
          <div className="sm:col-span-2"><AiTextAssist label="Polish bio with AI" getValue={() => domField("bio").get()} setValue={(v) => domField("bio").set(v)} run={(cur) => aiBio({ name: domField("full_name").get(), headline: domField("headline").get(), bio: cur })} /></div>
          <Field label="Email"><Input name="email" defaultValue={p.email ?? ""} /></Field>
          <Field label="Phone"><Input name="phone" defaultValue={p.phone ?? ""} /></Field>
          <Field label="Location"><Input name="location" defaultValue={p.location ?? ""} /></Field>
          <FileUpload name="resume_url" label="Resume (PDF, max 10 MB)" folder="resume" accept="application/pdf" maxMB={10} defaultValue={p.resume_url} />
          <FileUpload name="avatar_url" label="Profile photo (max 5 MB)" folder="profile" accept="image/*" defaultValue={p.avatar_url} />
          <PronunciationEditor defaultPhonetic={p.name_phonetic} defaultUrl={p.name_audio_url} />
        </div>
      </Card>
      <Card>
        <CardHeader><CardTitle>Stats and links</CardTitle></CardHeader>
        <div className="grid gap-4">
          <div className="flex flex-col gap-2 text-sm font-medium">
            Hero stats
            <StatsEditor name="stats" initial={p.stats ?? []} />
          </div>
          <div className="flex flex-col gap-2 text-sm font-medium">
            Social links
            <SocialsEditor
              name="socials"
              initial={(p.socials ?? []).map((x: any) => ({ platform: x.platform ?? x.label ?? "Other", url: (x.url ?? "").replace(/^mailto:/, "") }))}
            />
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader><CardTitle>SEO</CardTitle></CardHeader>
        <div className="grid gap-4">
          <Field label="Page title"><Input name="seo_title" defaultValue={p.seo?.title ?? ""} /></Field>
          <Field label="Meta description"><Textarea name="seo_description" rows={2} defaultValue={p.seo?.description ?? ""} /></Field>
          <AiTextAssist label="Suggest with AI" getValue={() => domField("seo_description").get()} setValue={(v) => domField("seo_description").set(v)} run={() => aiProfileMeta({ name: domField("full_name").get(), headline: domField("headline").get(), bio: domField("bio").get() })} />
        </div>
      </Card>
      <div className="flex items-center gap-4 xl:col-span-2">
        <Button type="submit" disabled={pending} size="sm">{pending ? "Saving…" : "Save profile"}</Button>
        {state && <span className={`text-sm ${state.ok ? "text-green-600" : "text-red-600"}`}>{state.message}</span>}
      </div>
      <UnsavedBar show={dirty} pending={pending} onDiscard={() => window.location.reload()} />
    </form>
  );
}
