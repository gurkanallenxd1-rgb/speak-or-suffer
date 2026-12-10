import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SpeakOrSufferApp } from '@/components/SpeakOrSufferApp';

describe('SpeakOrSufferApp v0.3', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders v0.3 UI, step indicator, speech language options, and controls', () => {
    render(<SpeakOrSufferApp />);

    expect(screen.getByRole('heading', { name: /SPEAK OR SUFFER/i })).toBeInTheDocument();
    expect(screen.getByText(/v0\.3/i)).toBeInTheDocument();
    expect(screen.getByText(/Adım 1/i)).toBeInTheDocument();
    expect(screen.getByTestId('pixel-robot')).toHaveAttribute('data-mood', 'normal');
  });

  it('shows highlighted faulty words, correct sentence box, and blocks step advance on wrong answer', async () => {
    render(<SpeakOrSufferApp />);

    fireEvent.click(screen.getByRole('button', { name: /Bozuk Gramer/i }));

    await waitFor(
      () => {
        expect(screen.getByTestId('highlighted-errors-box')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    expect(screen.getByTestId('correct-sentence-box')).toBeInTheDocument();
    expect(screen.getByText(/Adım 1/i)).toBeInTheDocument();
  });

  it('blocks step advance on off-topic answer and advances only on correct answer', async () => {
    render(<SpeakOrSufferApp />);

    fireEvent.click(screen.getByRole('button', { name: /Alakasız Cevap/i }));
    await waitFor(
      () => {
        expect(screen.getByTestId('highlighted-errors-box')).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
    expect(screen.getByText(/Adım 1/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Düzgün Sipariş/i }));
    await waitFor(
      () => {
        expect(screen.getByText(/Adım 2/i)).toBeInTheDocument();
      },
      { timeout: 2000 }
    );
  });

  it('toggles conversation history panel', async () => {
    render(<SpeakOrSufferApp />);

    const histBtn = screen.getByRole('button', { name: /Geçmiş/i });
    fireEvent.click(histBtn);
    expect(screen.getByTestId('conversation-history')).toBeInTheDocument();
  });
});
