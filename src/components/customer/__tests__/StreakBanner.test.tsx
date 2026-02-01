import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import StreakBanner from '../StreakBanner';

describe('StreakBanner', () => {
    it('renders start streak message when streak is 0', () => {
        render(<StreakBanner currentStreak={0} longestStreak={10} freezeTokens={0} />);
        expect(screen.getByText('Start Your Streak!')).toBeDefined();
    });

    it('renders streak count and bonus when streak is > 0', () => {
        render(<StreakBanner currentStreak={5} longestStreak={10} freezeTokens={1} />);
        expect(screen.getByText('5')).toBeDefined();
        expect(screen.getByText('day streak')).toBeDefined();
        expect(screen.getByText('+10% bonus')).toBeDefined(); // Tier bonus verification
    });

    it('shows freeze tokens if available', () => {
        render(<StreakBanner currentStreak={5} longestStreak={10} freezeTokens={2} />);
        expect(screen.getByText('2')).toBeDefined();
    });
});
