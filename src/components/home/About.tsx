'use client';

import { motion } from 'framer-motion';
import { Github, Mail } from 'lucide-react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { noOrphansChildren } from '@/lib/typography';
import { useMessages } from '@/lib/i18n/useMessages';

interface AboutProps {
    content: string;
    title?: string;
}

export default function About({ content, title }: AboutProps) {
    const messages = useMessages();
    const resolvedTitle = title || messages.home.about;

    return (
        <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
        >
            <h2 className="text-2xl font-serif font-bold text-primary mb-4">{resolvedTitle}</h2>
            <div className="text-neutral-700 dark:text-neutral-600 leading-relaxed">
                <ReactMarkdown
                    components={{
                        h1: ({ children }) => <h1 className="text-3xl font-serif font-bold text-primary mt-8 mb-4">{children}</h1>,
                        h2: ({ children }) => <h2 className="text-2xl font-serif font-bold text-primary mt-8 mb-4 border-b border-neutral-200 dark:border-neutral-800 pb-2">{children}</h2>,
                        h3: ({ children }) => <h3 className="text-xl font-semibold text-primary mt-6 mb-3">{children}</h3>,
                        p: ({ children }) => <p className="mb-4 last:mb-0">{noOrphansChildren(children)}</p>,
                        ul: ({ children }) => <ul className="list-disc pl-5 mb-5 space-y-1.5 marker:text-accent">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal pl-5 mb-5 space-y-1.5 marker:text-accent">{children}</ol>,
                        li: ({ children }) => <li className="mb-1">{noOrphansChildren(children)}</li>,
                        a: ({ href, title, children }) => {
                            const isEmail = href?.startsWith('mailto:');
                            const isLabGitHub = href === 'https://github.com/MAIR-Lab-HUST';
                            const Icon = isEmail ? Mail : isLabGitHub ? Github : null;
                            if (Icon) {
                                return (
                                    <a
                                        href={href}
                                        title={title}
                                        target={isLabGitHub ? '_blank' : undefined}
                                        rel={isLabGitHub ? 'noopener noreferrer' : undefined}
                                        className={`me-2 mt-2 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isEmail ? 'border-accent/40 bg-accent/10 text-primary hover:bg-accent/20' : 'border-neutral-200 bg-background text-neutral-700 hover:border-accent/50 dark:border-neutral-700 dark:text-neutral-400'}`}
                                    >
                                        <Icon aria-hidden="true" className="size-4 shrink-0" />
                                        <span>{children}</span>
                                    </a>
                                );
                            }
                            return (
                                <a href={href} title={title} target="_blank" rel="noopener noreferrer" className="rounded font-medium text-accent transition-colors hover:bg-accent/10 hover:underline">
                                    {children}
                                </a>
                            );
                        },
                        img: ({ src, alt }) => typeof src === 'string' && src === '/mair-lab-avatar.png' ? (
                            <Image src={src} alt={alt ?? ''} width={48} height={48} className="size-11 shrink-0 rounded-lg border border-neutral-200 bg-white object-contain sm:size-12" />
                        ) : null,
                        blockquote: ({ children }) => (
                            <blockquote className="my-6 rounded-xl border border-accent/30 bg-accent/5 px-4 py-4 text-[0.95rem] text-neutral-700 sm:px-5 dark:bg-accent/10 dark:text-neutral-400 [&_h3]:mt-0 [&_h3]:mb-2 [&_h3]:flex [&_h3]:items-center [&_h3]:gap-3 [&_h3_a]:font-semibold [&_h3_a]:text-primary [&_p]:mb-2 [&_p:last-child]:mb-0">
                                {children}
                            </blockquote>
                        ),
                        strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
                        em: ({ children }) => <em className="italic text-neutral-600 dark:text-neutral-500">{children}</em>,
                    }}
                >
                    {content}
                </ReactMarkdown>
            </div>
        </motion.section>
    );
}
