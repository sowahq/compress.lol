import * as m from '$lib/paraglide/messages.js';

type Message = () => string;

export const PLATFORM_SLUGS = ['discord', 'whatsapp', 'email'] as const;

export type PlatformSlug = (typeof PLATFORM_SLUGS)[number];

export const isPlatformSlug = (value: string): value is PlatformSlug =>
	(PLATFORM_SLUGS as readonly string[]).includes(value);

export const platformPath = (slug: PlatformSlug): string => `/${slug}`;

interface PlatformQuestion {
	id: string;
	question: Message;
	answer: Message;
}

export interface PlatformPage {
	presetId: string;
	link: Message;
	title: Message;
	description: Message;
	heading: Message;
	intro: Message;
	tips: Message[];
	questions: PlatformQuestion[];
}

export const PLATFORM_PAGES: Record<PlatformSlug, PlatformPage> = {
	discord: {
		presetId: 'discord',
		link: m.discord_link,
		title: m.discord_seo_title,
		description: m.discord_seo_description,
		heading: m.discord_heading,
		intro: m.discord_intro,
		tips: [m.discord_tip_nitro, m.discord_tip_length, m.discord_tip_mute],
		questions: [
			{ id: 'limit', question: m.discord_faq_limit_q, answer: m.discord_faq_limit_a },
			{ id: 'length', question: m.discord_faq_length_q, answer: m.discord_faq_length_a }
		]
	},
	whatsapp: {
		presetId: 'whatsapp',
		link: m.whatsapp_link,
		title: m.whatsapp_seo_title,
		description: m.whatsapp_seo_description,
		heading: m.whatsapp_heading,
		intro: m.whatsapp_intro,
		tips: [m.whatsapp_tip_media, m.whatsapp_tip_length],
		questions: [
			{ id: 'limit', question: m.whatsapp_faq_limit_q, answer: m.whatsapp_faq_limit_a },
			{ id: 'length', question: m.whatsapp_faq_length_q, answer: m.whatsapp_faq_length_a }
		]
	},
	email: {
		presetId: 'email',
		link: m.email_link,
		title: m.email_seo_title,
		description: m.email_seo_description,
		heading: m.email_heading,
		intro: m.email_intro,
		tips: [m.email_tip_encoding, m.email_tip_work, m.email_tip_length],
		questions: [
			{ id: 'limit', question: m.email_faq_limit_q, answer: m.email_faq_limit_a },
			{ id: 'larger', question: m.email_faq_larger_q, answer: m.email_faq_larger_a }
		]
	}
};
