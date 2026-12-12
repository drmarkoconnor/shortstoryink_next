// Only editorially selected, public material belongs here. The public reading
// pages and the private workshop planner draw on the same exercises.
export interface Conversation {
	slug: string
	title: string
	theme: string
	image: string
	byline: string
	introduction: string
	sources: { label: string; href: string }[]
	original: string
	attribution: string
	variation: string
	question: string
	interpretation: string
	exercise: string
	revision: string
	reflection: string
}

export const conversations: Conversation[] = [
	{
		slug: 'the-bench',
		title: 'Who is watching whom?',
		theme: 'Point of view',
		image: '/illustrations/park.webp',
		byline: 'Katherine Mansfield and William Shakespeare',
		introduction: 'Miss Brill sits on a park bench listening to the band. As she watches the Sunday crowd, it occurs to her that they are all actors in a play. And who, exactly, is in the audience?',
		sources: [
			{
				label: 'Read Miss Brill by Katherine Mansfield (PDF)',
				href: 'https://archive.katherinemansfieldsociety.org/assets/KM-Stories/MISS-BRILL1920.pdf#page=1',
			},
			{
				label: 'Read Jaques’s speech in As You Like It, Act II, scene vii',
				href: 'https://www.folger.edu/explore/shakespeares-works/as-you-like-it/read/2/7/',
			},
		],
		original: 'Even she had a part and came every Sunday.',
		attribution: 'Katherine Mansfield, Miss Brill',
		variation: 'She had a part and came every Sunday.',
		question: 'Whose surprise can you hear in that first word? What happens to your sense of Miss Brill when it disappears?',
		interpretation: 'For Jaques, everyone has a part. For Miss Brill, the wonder is that she has one too. I hear her small rush of delight in “Even”. We are still reading about her in the third person, yet for a moment the voice seems to be hers. That slip into a character’s way of thinking is called free indirect discourse.',
		exercise: 'Write 150 words about someone watching strangers in a public place. Halfway through, let us realise that one of the strangers has been watching them.',
		revision: 'Choose a detail that only your observer would notice. Try removing “she thought” or “he wondered” and let that person’s voice colour the description.',
		reflection: 'Where did you feel closest to your observer? Would the stranger tell the same story?',
	},
	{
		slug: 'a-love-letter',
		title: 'Love in plain sight',
		theme: 'Metaphor',
		image: '/illustrations/theme.webp',
		byline: 'William Shakespeare and Carol Ann Duffy',
		introduction: 'Listen to two sonnets, one offering a comparison with a summer’s day, the other poking fun at extravagant praise. Then see what happens when Carol Ann Duffy offers a lover an onion.',
		sources: [
			{
				label: 'Listen to Ian McKellen read Sonnet 18',
				href: 'https://poetryarchive.org/poem/shall-i-compare-thee-to-a-summers-day-sonnet-18/',
			},
			{
				label: 'Listen to Daniel Radcliffe read Sonnet 130',
				href: 'https://poetryarchive.org/poem/sonnet-130-my-mistress-eyes-are-nothing-like-the-sun/',
			},
			{
				label: 'Read Valentine by Carol Ann Duffy',
				href: 'https://www.scottishpoetrylibrary.org.uk/poem/valentine/',
			},
		],
		original: 'My mistress, when she walks, treads on the ground.',
		attribution: 'William Shakespeare, Sonnet 130',
		variation: 'My mistress, when she walks, floats above the ground.',
		question: 'Which speaker sounds more in love? Read both lines aloud. What do your lips and tongue have to do to say “treads”?',
		interpretation: 'I can hear the weight of a footfall in “treads”. The woman comes towards us under her own steam. In the altered line she seems to drift out of reach. Duffy gives us something solid enough to hold too, but the longer we hold it, the more complicated that gift becomes.',
		exercise: 'Write a love story in 100 words. One person gives the other an ordinary household object. Neither may mention love. By the last sentence, let us sense whether the relationship is beginning or ending.',
		revision: 'Keep the gift. Change only what the recipient does with it. See whether you can reverse the ending in a single gesture.',
		reflection: 'At which word does the object begin to mean something beyond itself?',
	},
	{
		slug: 'make-it-visible',
		title: 'What the hands say',
		theme: 'Concrete detail',
		image: '/illustrations/character.webp',
		byline: 'Steven Pinker on visual writing',
		introduction: 'What could a camera tell us about a woman waiting for someone? Try the two lines below, then listen to Steven Pinker talk to David Perell about helping a reader see.',
		sources: [
			{
				label: 'Watch Steven Pinker on visual writing, 07:05–11:50 (YouTube)',
				href: 'https://www.youtube.com/watch?v=nBQPnvmaNcE&t=425s',
			},
		],
		original: 'Eleanor was nervous about meeting him.',
		attribution: 'An example from the studio',
		variation: 'Eleanor smoothed the paper bag on her knee. The moment it lay flat she began to fold it again.',
		question: 'What do you know for certain in the first version? What else might you imagine from the second?',
		interpretation: 'The first line gets us to the meeting quickly. I’d keep it if the real drama began when he arrived. In the second, the time it takes to smooth the bag becomes part of the waiting. I find myself wondering what Eleanor will do if he does come.',
		exercise: 'Write three sentences about someone waiting for difficult news. Let us see only their hands and one object. Give the hands something quite ordinary to do, twice.',
		revision: 'Replace the second action with a plain statement of feeling. Read both versions aloud and decide how long you want the reader to wait.',
		reflection: 'Which version leaves more room for the reader? Is that what this moment needs?',
	},
]

export function getConversation(slug: string): Conversation | undefined {
	return conversations.find(conversation => conversation.slug === slug)
}
