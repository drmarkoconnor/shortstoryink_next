import { settingIllustrations } from '@/lib/illustrations/catalog'

const beginnings: Record<string, { opening: string; detail: string }> = {
	park: {
		opening: 'At four, Eleanor moved the paper bag to make room for him. At ten past, she put it back.',
		detail: 'What did she bring for him?',
	},
	'railway-platform': {
		opening: 'He had promised to wave as the train pulled out. When the time came, he stepped behind a pillar.',
		detail: 'Whose face is at the window?',
	},
	cafe: {
		opening: 'Before the waiter came back, she slipped off her wedding ring. He brought her the usual two coffees.',
		detail: 'What does the waiter already know?',
	},
	kitchen: {
		opening: 'Every morning she put out two cups. This morning she used the second one to hold the screws from the kitchen door.',
		detail: 'Who taught her to mend things?',
	},
	'coastal-path': {
		opening: 'Someone had folded a coat and laid it on the grass. As Martin stepped over it, a telephone rang in the pocket.',
		detail: 'What name comes up on the screen?',
	},
	'room-at-dusk': {
		opening: 'As the last of the light went, my father began to tell me. I took my hand off the switch.',
		detail: 'Why is it easier in the dark?',
	},
}

export const gardenScenes = settingIllustrations.map(({ id, title, alt, src }) => ({
	id, title,
	alt: id === 'park' ? 'A woman on a park bench, a paper bag beside her, looking towards the bandstand.' : alt,
	src: id === 'park' ? '/garden/park.webp' : src,
	thumbnail: src,
	...beginnings[id],
}))
