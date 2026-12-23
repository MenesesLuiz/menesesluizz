import React, { useRef } from 'react'
import { MailIcon } from 'lucide-react'
import { contacts } from '@/data/site'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { useContent } from '@/lib/lang'
import { cn } from '@/lib/utils'
import { GithubIcon, LinkedinIcon } from './brand-icons'
import { Kanji } from './kanji'

// Baseado no sticky-footer do 21st.dev. A animação de entrada, que usava o pacote
// 'motion', foi refeita com GSAP, e os brilhos radiais e o desfoque saíram: o site usa só cores sólidas.

interface FooterLink {
	title: string
	href: string
	icon?: React.ComponentType<{ className?: string }>
}
interface FooterLinkGroup {
	label: string
	links: FooterLink[]
}

type StickyFooterProps = React.ComponentProps<'footer'>

export function StickyFooter({ className, ...props }: StickyFooterProps) {
	const year = new Date().getFullYear()
	const { navLinks, ui } = useContent()
	const footerLinkGroups: FooterLinkGroup[] = [
		{ label: ui.navigation, links: [{ title: ui.home, href: '#home' }, ...navLinks.slice(0, -1)] },
		{ label: navLinks[6].title, links: socialLinks },
	]

	return (
		<footer
			id="contact"
			className={cn('sticky-footer relative w-full', className)}
			style={{ clipPath: 'polygon(0% 0, 100% 0%, 100% 100%, 0 100%)' }}
			// O conteúdo é fixo por baixo da página: focar um link aqui não rola a tela, então rola até o fim.
			onFocusCapture={(e) => e.target.matches(':focus-visible') && e.currentTarget.scrollIntoView({ block: 'end' })}
			{...props}
		>
			{/* No celular o conteúdo é mais alto que a tela, então o footer fica no fluxo normal; a revelação por baixo vale a partir de md. */}
			<div className="bottom-0 w-full md:fixed md:h-(--footer-h)">
				<div className="sticky-footer-inner h-full md:sticky md:overflow-y-auto">
					<div className="bg-beni text-kinari relative flex size-full flex-col justify-between gap-5 overflow-hidden px-4 py-8 md:px-12">
						{/* Higanbana índigo no espaço vazio à direita: o caule nasce na borda de baixo e a flor se inclina com ele. O SVG tem a altura do footer e a flor inteira, alinhada à margem direita. Fica atrás do conteúdo (vem antes no DOM). */}
						<img
							src="/hero/higanbana-ai-curva.svg"
							alt=""
							aria-hidden
							decoding="async"
							className="pointer-events-none absolute right-12 bottom-0 hidden h-full max-w-none select-none min-[1360px]:block"
						/>
						<div className="relative grid gap-8 md:flex md:gap-12 xl:gap-16">
							<AnimatedContainer className="w-full max-w-sm space-y-4 xl:max-w-xs">
								<p className="font-display text-3xl tracking-wide">
									ML<span className="text-sumi">.</span>dev
								</p>
								<p className="text-[1.2rem] leading-snug font-semibold">
									{ui.footerIntro}
								</p>
							</AnimatedContainer>
							{footerLinkGroups.map((group, index) => (
								<AnimatedContainer
									key={index}
									delay={0.1 + index * 0.1}
									className={cn('shrink-0', group.links.length > 3 && 'hidden lg:block')}
								>
									<div>
										<h3 className="font-display text-sumi text-2xl tracking-wide">
											{group.label}
										</h3>
										<ul className={cn('mt-2 gap-x-8', group.links.length > 3 && 'grid grid-cols-2')}>
											{group.links.map((link) => (
												<li key={link.title}>
													<a
														href={link.href}
														target={link.href.startsWith('http') ? '_blank' : undefined}
														rel="noreferrer"
														className="font-display inline-flex items-center py-1.5 text-2xl leading-none tracking-wide underline-offset-4 hover:underline"
													>
														{link.icon && <link.icon className="me-2 size-5" />}
														{link.title}
													</a>
												</li>
											))}
										</ul>
									</div>
								</AnimatedContainer>
							))}
						</div>
						<AnimatedContainer delay={0.3} className="relative flex items-end justify-center gap-4 md:gap-8">
							<Kanji text="進歩" className="text-sumi text-[13vw] md:text-[9vw]" />
							<p
								aria-hidden
								className="font-display text-kinari text-center text-[11vw] leading-[0.8] select-none md:text-[9.5vw]"
							>
								MenesesLuiz<span className="text-sumi">.dev</span>
							</p>
						</AnimatedContainer>
						<div className="relative flex flex-col items-center justify-between gap-2 bg-sumi -mx-4 -mb-8 px-4 py-3 text-center text-sm md:-mx-12 md:flex-row md:px-12 md:text-left">
							<p>© {year} MenesesLuiz.dev. {ui.rights}</p>
							<p>
								{ui.madeWith}{' '}
								<a href="https://kanjivg.tagaini.net" target="_blank" rel="noreferrer" className="underline">
									KanjiVG
								</a>{' '}
								(CC BY-SA 3.0)
								{' '}· Maneki-neko:{' '}
								<a href="https://sketchfab.com/3d-models/maneki-neko-170f632b9b294fdabc660ba91894c10a" target="_blank" rel="noreferrer" className="underline">
									Ramujiro
								</a>{' '}
								(CC BY 4.0)
							</p>
						</div>
					</div>
				</div>
			</div>
		</footer>
	)
}

// Enquanto o link não for preenchido em data/site.ts, aponta para o topo do contato.
const orPlaceholder = (href: string) => href || '#contact'

const socialLinks: FooterLink[] = [
	{ title: 'GitHub', href: orPlaceholder(contacts.github), icon: GithubIcon },
	{ title: 'LinkedIn', href: orPlaceholder(contacts.linkedin), icon: LinkedinIcon },
	{ title: contacts.email || 'E-mail', href: contacts.email ? `mailto:${contacts.email}` : '#contact', icon: MailIcon },
]

type AnimatedContainerProps = React.ComponentProps<'div'> & {
	delay?: number
}

function AnimatedContainer({ delay = 0.1, children, ...props }: AnimatedContainerProps) {
	const ref = useRef<HTMLDivElement>(null)

	useGSAP(
		() => {
			const el = ref.current
			if (!el || prefersReducedMotion()) return
			// O conteúdo do footer é fixo na tela; o gatilho é o próprio <footer>, que segue o fluxo da página.
			// Entrada por recorte, sem fade nem desfoque.
			gsap.from(el, {
				clipPath: 'inset(0% 0% 100% 0%)',
				y: -16,
				duration: 0.8,
				delay,
				ease: 'expo.out',
				clearProps: 'clipPath',
				scrollTrigger: { trigger: el.closest('footer'), start: 'top bottom', once: true },
			})
		},
		{ scope: ref },
	)

	return (
		<div ref={ref} {...props}>
			{children}
		</div>
	)
}
