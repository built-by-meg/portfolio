// Visual pieces for the "Midnight" look: waveform hero background, decrypting headline, spotlight cards.
import type { CSSProperties, ReactNode } from 'react';
import DecryptedText from './components/reactbits/DecryptedText';
import SpotlightCard from './components/reactbits/SpotlightCard';
import Threads from './components/reactbits/Threads';

export function HeroBackground() {
  return (
    <div className="absolute inset-0 opacity-80">
      <Threads color={[0.37, 0.92, 0.83]} amplitude={1.2} distance={0.3} enableMouseInteraction lineCount={60} speed={0.4} />
    </div>
  );
}

export function HeroHeadline() {
  return (
    <h1 className="display-tight max-w-3xl font-display text-5xl leading-[1.02] text-ink sm:text-6xl">
      <DecryptedText
        text="What does good sound like?"
        animateOn="view"
        sequential
        speed={35}
        revealDirection="start"
        encryptedClassName="text-accent"
      />
    </h1>
  );
}

export function ThemedCard({ children }: { children: ReactNode }) {
  return (
    <SpotlightCard
      theme="dark"
      spotlightColor="rgba(94,234,212,0.6)"
      className="!rounded-2xl !p-6"
      style={{ '--spotlight-card-surface': 'var(--color-surface)' } as CSSProperties}
    >
      {children}
    </SpotlightCard>
  );
}
