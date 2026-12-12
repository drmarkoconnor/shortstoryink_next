import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideShell, GuideHero, GuideStep, NextGuideLink } from '../guide-content'
export const metadata: Metadata = { title: "Getting started | How to use this site", description: "Create your account, confirm your email, and return whenever you are ready to write." }
export default function Page() { return <GuideShell activeHref="/guide/new-writers/getting-started">
<GuideHero kicker="Getting started" title="A doorway to your writing desk." body="The studio is open by invitation. If you’ve written here before, you can go straight to sign-in." />
<GuideStep number="01" title="Accept your invitation." image="sign-up" caption="Use the email address your editor invited.">
<p>Already have an account? <Link href="/auth/sign-in" className="studio-link">Sign in to the studio</Link>.</p>
<p>If you’re new, follow the instructions in your invitation. On the account form, enter your email and choose a password. Type it again to confirm, then choose <strong>Set up account</strong>.</p>
</GuideStep>
<GuideStep number="02" title="Confirm your email." image="confirm-email" caption="The confirmation screen explains what to do next.">
<p>{"Open the confirmation email and follow its link. Check your spam folder if it does not arrive."}</p>
<p>Confirming your address activates your account. You decide when to send a piece for a close read.</p>
</GuideStep>
<GuideStep number="03" title="Come back to your studio." image="sign-in" caption="Sign in, or request a password reset from the same screen.">
<p><Link href="/auth/sign-in" className="studio-link">Sign in</Link> with the same email and password. If you’ve forgotten your password, enter your email, choose <strong>Forgot password?</strong> and select <strong>Send password reset email</strong>. Follow the link in your inbox.</p>
<p>Returning after a break? Open the help on the sign-in page if your old password no longer works.</p>
</GuideStep>
<NextGuideLink href="/guide/new-writers/submitting" label="Submit a draft" />
</GuideShell> }
