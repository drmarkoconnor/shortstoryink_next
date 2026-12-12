import Link from 'next/link'
import styles from './header.module.css'

export function GardenHeader() {
	return (
		<header className={styles.header}>
			<div className={styles.masthead}>
				<Link href="/" aria-label="shortstory.ink home" className={styles.logo}>
					<svg viewBox="0 0 38 50" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
						<path d="M2 47Q10 27 13 15Q22 13 26 8L34 14Q30 20 31 28Q16 34 2 47Z" />
						<path d="M2 47L20 24M8 36L15 17Q21 16 25 12M29 15Q27 19 28 26L14 34M25 6L34 13L36 10L27 3Z" />
						<circle cx="21" cy="23" r="2" fill="currentColor" />
						<path d="M28 4L32 1L37 6L35 9M23 19L23 15M25 21L27 20" />
					</svg>
					<span>shortstory.<i>ink</i></span>
				</Link>
				<nav aria-label="Explore the studio">
					<Link href="/#garden">Story garden</Link>
					<Link href="/conversations">Literary conversations</Link>
					<Link href="/#about">About<span> the studio</span></Link>
				</nav>
				<Link className={styles.signIn} href="/auth/sign-in">Sign in <span aria-hidden="true">→</span></Link>
			</div>
		</header>
	)
}
