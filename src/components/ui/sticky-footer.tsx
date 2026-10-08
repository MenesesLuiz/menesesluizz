import React, { useRef } from 'react'
import { MailIcon } from 'lucide-react'
import { contacts, navLinks } from '@/data/site'
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'
import { GithubIcon, LinkedinIcon, WhatsappIcon } from './brand-icons'
import { Button } from './button'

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

	return (
		<footer
			id="contato"
			className={cn('sticky-footer relative w-full', className)}
			style={{ clipPath: 'polygon(0% 0, 100% 0%, 100% 100%, 0 100%)' }}
			{...props}
		>
			<div className="fixed bottom-0 h-(--footer-h) w-full">
				<div className="sticky-footer-inner sticky h-full overflow-y-auto">
					<div className="relative flex size-full flex-col justify-between gap-5 border-t px-4 py-8 md:px-12">
						<div className="relative mt-10 grid grid-cols-2 gap-8 md:flex md:flex-row xl:mt-0">
							<AnimatedContainer className="col-span-2 w-full max-w-sm space-y-4 md:min-w-2xs">
								<p className="font-display text-3xl tracking-wide">
									ML<span className="text-crimson">.</span>dev
								</p>
								<p className="text-muted-foreground mt-8 text-sm md:mt-0">
									Sites criativos, rápidos e leves, feitos para funcionar bem
									em qualquer aparelho. Aberto a projetos freelance.
								</p>
								<div className="flex gap-2">
									{socialLinks.map((link) => (
										<Button
											key={link.title}
											asChild
											size="icon"
											variant="outline"
											className="hover:text-crimson size-8"
										>
											<a
												href={link.href}
												aria-label={link.title}
												target={link.href.startsWith('http') ? '_blank' : undefined}
												rel="noreferrer"
											>
												{link.icon && <link.icon className="size-4" />}
											</a>
										</Button>
									))}
								</div>
							</AnimatedContainer>
							{footerLinkGroups.map((group, index) => (
								<AnimatedContainer
									key={group.label}
									delay={0.1 + index * 0.1}
									className="w-full"
								>
									<div>
										<h3 className="font-display text-crimson text-sm tracking-widest uppercase">
											{group.label}
										</h3>
										<ul className="text-muted-foreground mt-4 space-y-2 text-sm md:text-xs lg:text-sm">
											{group.links.map((link) => (
												<li key={link.title}>
													<a
														href={link.href}
														target={link.href.startsWith('http') ? '_blank' : undefined}
														rel="noreferrer"
														className="hover:text-bone inline-flex items-center"
													>
														{link.icon && <link.icon className="me-1 size-4" />}
														{link.title}
													</a>
												</li>
											))}
										</ul>
									</div>
								</AnimatedContainer>
							))}
						</div>
						<AnimatedContainer delay={0.3} className="relative">
							<p
								aria-hidden
								className="font-display text-bone text-center text-[15.5vw] leading-[0.8] select-none md:text-[12.5vw]"
							>
								MenesesLuiz<span className="text-crimson">.dev</span>
							</p>
						</AnimatedContainer>
						<div className="text-muted-foreground relative flex flex-col items-center justify-between gap-2 border-t pt-2 text-sm md:flex-row">
							<p>© {year} MenesesLuiz.dev. Todos os direitos reservados.</p>
							<p>Feito com React, GSAP, Lenis e three.js</p>
						</div>
					</div>
				</div>
			</div>
		</footer>
	)
}

// Enquanto o link não for preenchido em data/site.ts, aponta para o topo do contato.
const orPlaceholder = (href: string) => href || '#contato'

const socialLinks: FooterLink[] = [
	{ title: 'GitHub', href: orPlaceholder(contacts.github), icon: GithubIcon },
	{ title: 'LinkedIn', href: orPlaceholder(contacts.linkedin), icon: LinkedinIcon },
	{ title: 'E-mail', href: contacts.email ? `mailto:${contacts.email}` : '#contato', icon: MailIcon },
	{ title: 'WhatsApp', href: contacts.whatsapp ? `https://wa.me/${contacts.whatsapp}` : '#contato', icon: WhatsappIcon },
]

const footerLinkGroups: FooterLinkGroup[] = [
	{
		label: 'Navegação',
		links: [{ title: 'Início', href: '#inicio' }, ...navLinks.filter((l) => l.href !== '#contato')],
	},
	{
		label: 'Contato',
		links: socialLinks,
	},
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
