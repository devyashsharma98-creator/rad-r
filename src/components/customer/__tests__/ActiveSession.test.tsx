import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ActiveSession from '../ActiveSession';

// Mock the hook dependencies
vi.mock('@/hooks/useSessions', () => ({
    useSessionTimer: () => '00:15:00'
}));

vi.mock('@/services', () => ({
    calculateBill: () => ({ estimatedBill: 150, estimatedCoins: 15 }),
    getDurationMinutes: () => 15
}));

describe('ActiveSession', () => {
    it('renders idle state when no session provided', () => {
        render(<ActiveSession session={null} />);
        expect(screen.getByText('No Active Session')).toBeDefined();
        expect(screen.getByText('IDLE')).toBeDefined();
    });

    it('renders session details when session is active', () => {
        const mockSession = {
            id: '123',
            stationName: 'Gaming PC-01',
            stationType: 'PC',
            startTime: new Date(),
            userId: 'user-1'
        };

        render(<ActiveSession session={mockSession} />);

        expect(screen.getByText('Active Session')).toBeDefined();
        expect(screen.getByText('Gaming PC-01')).toBeDefined();
        expect(screen.getByText('LIVE')).toBeDefined();

        // Check mocked values
        expect(screen.getByText('00:15:00')).toBeDefined();
        expect(screen.getByText('+15')).toBeDefined(); // Coins
        expect(screen.getByText('₹150')).toBeDefined(); // Bill
    });
});
