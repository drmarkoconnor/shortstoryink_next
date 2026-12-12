import type { ReactNode } from 'react'
import { GardenHeader } from '@/components/garden/header'
import styles from './conversations.module.css'

export default function ConversationsLayout({ children }: { children: ReactNode }) {
	return (
		<div className={styles.paper}>
			<GardenHeader />
			<main id="main-content" className={styles.folio}>{children}</main>
		</div>
	)
}
