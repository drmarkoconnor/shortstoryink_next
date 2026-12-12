import type { Metadata } from 'next'
import { GuideShell, GuideHero, GuideStep, NextGuideLink } from '../guide-content'
export const metadata: Metadata = { title: "Behind the scenes | How to use this site", description: "Your editor reads privately, prepares the feedback, and deliberately publishes it back to you." }
export default function Page() { return <GuideShell activeHref="/guide/new-writers/how-feedback-works">
<GuideHero kicker="Behind the scenes" title="A considered response, shared when ready." body="Your editor reads privately, prepares the feedback, and deliberately publishes it back to you." />
<GuideStep number="01" title="Read and respond privately." image="teacher-review" caption="An editor’s manuscript workspace with a fictional example.">
<p>{"Submitted pieces enter the review queue. Your editor opens a manuscript and attaches comments to particular passages."}</p>
<p>{"Draft feedback stays private while that reading is in progress."}</p>
</GuideStep>
<GuideStep number="02" title="Publish a complete response." image="teacher-publish" caption="Publication is a separate, deliberate action.">
<p>{"The editor can add an overview before confirming publication. The writer then receives the overview and the anchored comments together."}</p>
<p>Here, “publish” means return the feedback to the writer. Group readers cannot see the editor’s notes, even when you share the piece with them.</p>
</GuideStep>
<GuideStep number="03" title="Bring an editorial idea to life." image="handout" caption="An illustrated handout being prepared in the editorial studio.">
<p>Editors can also prepare illustrated handouts and exercises. Choose <strong>Reading</strong>, then <strong>Open shared materials</strong> to find your group’s resources.</p>
</GuideStep>
<NextGuideLink href="/guide/new-writers" label="Return to the guide overview" />
</GuideShell> }
