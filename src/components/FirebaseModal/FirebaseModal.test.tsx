import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FirebaseModal from './FirebaseModal';

describe('FirebaseModal', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Firebase config inputs and closes on Cancel', () => {
    const onClose = vi.fn();
    render(<FirebaseModal onClose={onClose} />);

    expect(
      screen.getByText(/Connect Google Firebase/i)
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText('AIzaSy...')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
