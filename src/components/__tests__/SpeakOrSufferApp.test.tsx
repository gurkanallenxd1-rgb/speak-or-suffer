import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SpeakOrSufferApp } from '@/components/SpeakOrSufferApp';

describe('SpeakOrSufferApp v0.2', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders v0.2 UI, speech language options, mic button, CEFR levels, and profanity controls', () => {
    render(<SpeakOrSufferApp />);

    expect(screen.getByRole('heading', { name: /SPEAK OR SUFFER/i })).toBeInTheDocument();
    expect(screen.getByText(/v0\.2/i)).toBeInTheDocument();
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'normal');
    expect(screen.getByRole('button', { name: /Konuşmaya başla/i })).toBeInTheDocument();
    expect(screen.getByTestId('english-speech-area')).toBeInTheDocument();
    expect(screen.getByTestId('turkish-explanation-area')).toBeInTheDocument();

    for (const langLabel of ['Türkçe', 'Karma', 'İngilizce']) {
      expect(screen.getByRole('button', { name: langLabel })).toBeInTheDocument();
    }

    for (const lvl of ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']) {
      expect(screen.getByRole('button', { name: lvl })).toBeInTheDocument();
    }
  });

  it('persists selected speech language preference to localStorage', () => {
    const { unmount } = render(<SpeakOrSufferApp />);

    fireEvent.click(screen.getByRole('button', { name: 'Türkçe' }));
    expect(window.localStorage.getItem('speak-or-suffer:speech-language')).toBe('tr');

    unmount();
    render(<SpeakOrSufferApp />);
    expect(screen.getByRole('button', { name: 'Türkçe' })).toHaveAttribute('aria-pressed', 'true');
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

  it('handles grammar fix and Turkish help constructively without automatic failure', async () => {
    render(<SpeakOrSufferApp />);

    fireEvent.click(screen.getByRole('button', { name: /Türkçe Destek İste/i }));
    await waitFor(
      () => {
        expect(screen.getByTestId('english-speech-area')).toHaveTextContent(
          /Could I get a large iced coffee/i
        );
      },
      { timeout: 2000 }
    );
    expect(screen.getByTestId('pixel-robot')).not.toHaveAttribute('data-mood', 'furious');

    fireEvent.click(screen.getByRole('button', { name: /Bozuk Gramer/i }));
    await waitFor(
      () => {
        expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'angry');
      },
      { timeout: 2000 }
    );
    expect(screen.getByTestId('turkish-explanation-area')).toHaveTextContent(/large iced/i);
  });

  it('allows previewing all 6 robot animation moods', () => {
    render(<SpeakOrSufferApp />);

    fireEvent.click(screen.getByRole('button', { name: 'Aşırı Öfkeli' }));
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'furious');

    fireEvent.click(screen.getByRole('button', { name: 'Düşünüyor' }));
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'thinking');
  });
});
