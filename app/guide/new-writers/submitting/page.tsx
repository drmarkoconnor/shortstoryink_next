import type { Metadata } from 'next'
import { GuideShell, GuideHero, GuideStep, NextGuideLink } from '../guide-content'
export const metadata: Metadata = { title: "Submitting | How to use this site", description: "Bring one piece, add its title, and send it for a close read when you are ready." }
export default function Page() { return <GuideShell activeHref="/guide/new-writers/submitting">
<GuideHero kicker="Submitting" title="Give your draft room to be read." body="Bring one piece, add its title, and send it for a close read when you are ready." />
<GuideStep number="01" title="Start with a single piece." image="draft-filled" caption="Add your title and group below the draft. The button shown here now reads “Send for a close read”.">
<p>In <strong>Writing</strong>, choose <strong>Write or send one piece</strong> to reach the single draft. Select <strong>Start or paste a piece</strong> or <strong>Continue writing</strong>. If you’ve brought a sentence from the home page, check for an unfinished draft before you paste.</p>
<p>The browser can keep a recovery copy of your unfinished draft on this device for up to seven days. Signing out clears the copy. Use <strong>Download draft</strong> to keep your own copy.</p>
<p>Working in a project instead? Your working documents stay private. Only the copy you choose to submit goes to the editor. Keep a separate copy of your project, too.</p>
</GuideStep>
<GuideStep number="02" title="Send your piece to your editor." image="submission-saved" caption="Look for “Submission saved” before leaving the page.">
<p>Add your title, check the writing group and choose <strong>Send for a close read</strong>. Wait for <strong>Submission saved</strong>. Your piece is now on the editor’s desk.</p>
<p>Choosing the group tells the editor where the piece belongs. Other writers cannot read it just because they belong to that group.</p>
</GuideStep>
<GuideStep number="03" title="Choose readers if you wish.">
<p>Under <strong>Previous submissions</strong>, choose the version. If your group has other eligible readers, choose <strong>Share with your group</strong>. Tick each reader you want, check the count and confirm. New members won’t be added automatically.</p>
<p>Readers see that version and can respond to the whole piece. Your editor’s notes stay private. Each reader’s response is visible to you, that reader and the editors.</p>
<p>Use <strong>Edit sharing</strong> to change readers or <strong>Stop sharing</strong> to withdraw group access. You keep the responses you’ve received.</p>
</GuideStep>
<NextGuideLink href="/guide/new-writers/feedback" label="Read feedback" />
</GuideShell> }
