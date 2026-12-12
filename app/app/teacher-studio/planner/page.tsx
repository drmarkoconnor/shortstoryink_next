import Link from 'next/link'
import { requireTeacher } from '@/lib/auth/get-current-profile'
import { WorkshopDesigner } from '@/components/planner/workshop-designer'
import { suggestVariation } from './actions'

export default async function PlannerPage() {
	await requireTeacher()
	return (
		<div className="mx-auto max-w-6xl">
			<header className="print-controls mb-8">
				<Link className="studio-link" href="/app/teacher-studio">← Editorial studio</Link>
				<h1 className="studio-heading mt-5">Workshop designer</h1>
				<p className="mt-3 max-w-2xl leading-7 text-studio-muted">
					Your plan stays on this page. Copy or print the handout before leaving.
					Nothing is saved to your documents or sent to the group.
				</p>
			</header>
			<WorkshopDesigner suggestAction={process.env.OPENAI_API_KEY ? suggestVariation : undefined} />
		</div>
	)
}
