import type { Metadata } from 'next'
import { GuideShell, GuideHero, GuideStep, NextGuideLink } from '../guide-content'
export const metadata: Metadata = { title: "Revising | How to use this site", description: "A revision continues the same piece while preserving the earlier manuscript and its feedback." }
export default function Page() { return <GuideShell activeHref="/guide/new-writers/revising">
<GuideHero kicker="Revising" title="Make room for the next version." body="A revision continues the same piece while preserving the earlier manuscript and its feedback." />
<GuideStep number="01" title="Begin from the returned piece." image="start-revision" caption="The confirmation keeps the move from reading to revising deliberate.">
<p>Open the latest returned version. Choose <strong>Start a new revision</strong>, then <strong>Start revision</strong>. If a newer draft is already with the editor, wait for its feedback first.</p>
</GuideStep>
<GuideStep number="02" title="Work on the next draft." image="revision" caption="The source and next-version labels keep your place in the revision history clear.">
<p>{"The revision workspace shows the source version and the next version. Edit your text and title, then choose Submit revision when it is ready for another reading."}</p>
<p>You can use <strong>Keep a revision note</strong> to record a choice in your private notebook. Only you see that note.</p>
<p>Each submitted revision keeps the earlier feedback intact. To let group readers see the new version, choose its readers separately.</p>
</GuideStep>
<GuideStep number="03" title="Keep your history close." image="version-history" caption="Version history connects the drafts of one piece.">
<p>{"Open Version history to return to earlier feedback. Each published response remains with the version it describes."}</p>
</GuideStep>
<NextGuideLink href="/guide/new-writers/how-feedback-works" label="How feedback works" />
</GuideShell> }
