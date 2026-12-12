import type { Metadata } from 'next'
import { GuideShell, GuideHero, GuideStep, NextGuideLink } from '../guide-content'
export const metadata: Metadata = { title: "Reading feedback | How to use this site", description: "Open Feedback to find the pieces your editor has returned and read comments in context." }
export default function Page() { return <GuideShell activeHref="/guide/new-writers/feedback">
<GuideHero kicker="Reading feedback" title="Return to the words with fresh eyes." body="Open Feedback to find the pieces your editor has returned. An email may also let you know when feedback is ready." />
<GuideStep number="01" title="Begin with the overview." image="feedback-overview" caption="The overview introduces the feedback before you work through individual passages.">
<p>Choose <strong>Open finished piece</strong> for the latest return, or select an earlier piece and choose <strong>Read finished piece</strong>.</p>
<p>Read the editorial letter first. Check the title and version above it. You can return to the same feedback later.</p>
</GuideStep>
<GuideStep number="02" title="Read a note in context." image="feedback-note" caption="A comment opens beside the passage it describes.">
<p>{"Choose a marker beside a highlighted passage to open its comment. Craft notes, Quick fixes and All notes let you choose which kind of feedback to read."}</p>
<p>Choose <strong>Close</strong> or press Escape to return to the passage. Use <strong>Next</strong> and <strong>Previous</strong> to move through longer pieces.</p>
</GuideStep>
<NextGuideLink href="/guide/new-writers/revising" label="Begin a revision" />
</GuideShell> }
