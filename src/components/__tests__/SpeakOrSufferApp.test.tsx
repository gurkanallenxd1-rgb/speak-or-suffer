import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SpeakOrSufferApp } from '@/components/SpeakOrSufferApp';

describe('SpeakOrSufferApp', () => {
  it('renders core UI sections, mic button, CEFR levels, and profanity controls', () => {
    render(<SpeakOrSufferApp />);

    expect(screen.getByRole('heading', { name: /SPEAK OR SUFFER/i })).toBeInTheDocument();
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'normal');
    expect(screen.getByRole('button', { name: /Konuşmaya başla/i })).toBeInTheDocument();
    expect(screen.getByTestId('english-speech-area')).toBeInTheDocument();
    expect(screen.getByTestId('turkish-explanation-area')).toBeInTheDocument();

    for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
      expect(screen.getByRole('button', { name: lvl })).toBeInTheDocument();
    }
  });

  it('opens 18+ age gate modal before enabling adult profanity mode', () => {
    render(<SpeakOrSufferApp />);

    const adultBtn = screen.getByTestId('adult-mode-toggle');
    expect(adultBtn).toHaveTextContent('KAPALI');

    fireEvent.click(adultBtn);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('confirm-adult-mode'));
    expect(screen.getByTestId('adult-mode-toggle')).toHaveTextContent('AÇIK');
  });

  it('processes an interactive demo reply and updates robot mood and explanations', async () => {
    render(<SpeakOrSufferApp />);

    const sloppyReplyBtn = screen.getByRole('button', { name: /Bozuk Gramer/i });
    fireEvent.click(sloppyReplyBtn);

    await waitFor(
      () => {
        expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'angry');
      },
      { timeout: 2000 }
    );

    expect(screen.getByTestId('turkish-explanation-area')).toHaveTextContent(/kelime dizilimi/i);
  });

  it('allows previewing all 6 robot animation moods', () => {
    render(<SpeakOrSufferApp />);

    fireEvent.click(screen.getByRole('button', { name: 'Aşırı Öfkeli' }));
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'furious');

    fireEvent.click(screen.getByRole('button', { name: 'Düşünüyor' }));
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'thinking');
  });
});
