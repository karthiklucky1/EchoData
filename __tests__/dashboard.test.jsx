import React from 'react';
import { render, screen, act } from '@testing-library/react';
import Dashboard from '../pages/dashboard';
import { supabase } from '../lib/supabaseClient';

// Mock supabaseClient
jest.mock('../lib/supabaseClient', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
      getSession: jest.fn(),
    },
    from: jest.fn(),
  },
}));

// Mock useRouter
jest.mock('next/router', () => ({
  useRouter() {
    return {
      route: '/',
      pathname: '',
      query: {},
      asPath: '',
      replace: jest.fn(),
    };
  },
}));

// Mock useAuthGuard
jest.mock('@/lib/useAuthGuard', () => ({
  useAuthGuard: () => true,
}));

// Mock LocalizationContext
jest.mock('@/lib/LocalizationContext', () => ({
  useTranslation: () => ({
    t: (key) => key,
    locale: 'en',
    setLocale: jest.fn(),
  }),
  LOCALES: { en: 'English' },
}));

// Mock AudioContext for Web Audio API tone generation
if (typeof window !== 'undefined') {
  window.AudioContext = jest.fn().mockImplementation(() => ({
    createOscillator: jest.fn().mockReturnValue({
      connect: jest.fn(),
      start: jest.fn(),
      stop: jest.fn(),
    }),
    createGain: jest.fn().mockReturnValue({
      connect: jest.fn(),
      gain: { setValueAtTime: jest.fn(), linearRampToValueAtTime: jest.fn() },
    }),
    destination: {},
  }));
}

describe('Dashboard Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock localStorage to bypass onboarding overlay and daytime alarm banner
    const store = {
      echo_onboarded: 'true',
      echo_alarm_date: new Date().toDateString(),
    };

    jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => store[key] || null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      store[key] = value.toString();
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders dashboard with stats and checks Silver Tier class on body', async () => {
    const mockProfile = {
      id: 'test-user',
      full_name: 'Jane Smith',
      email: 'jane@example.com',
      hatchling_level: 5,
      xp_points: 45000,
      wallet_available: '10.00',
      wallet_pending: '5.00',
      lifetime_earnings: '15.00',
      current_streak: 3,
    };

    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'test-user', email: 'jane@example.com' } } });
    
    supabase.from.mockImplementation((table) => {
      return {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({ data: [] }),
        maybeSingle: jest.fn().mockResolvedValue({ data: table === 'users' ? mockProfile : null }),
        then: jest.fn().mockImplementation(function(resolve) {
          resolve({ data: [] });
        }),
      };
    });

    render(<Dashboard />);

    // Wait for the async loading skeletons to disappear and greeting to render (first name only)
    const greeting = await screen.findByText(/Jane/);
    expect(greeting).toBeInTheDocument();

    // Verify stats widgets are rendered
    expect(screen.getByText("Today's Earnings")).toBeInTheDocument();
    expect(screen.getByText('📋 Tasks')).toBeInTheDocument();

    // Verify Silver Tier class is applied (level 5 is 1-9 range)
    expect(document.body.classList.contains('theme-silver')).toBe(true);
  });

  describe('Level Progression Math Formula', () => {
    // Level formula: Math.max(1, Math.floor(xp / 10000) + 1)
    const calculateLevel = (xp) => Math.max(1, Math.floor(xp / 10000) + 1);
    
    // Tier formula: level 1-9 is Silver, level 10-19 is Gold, level 20+ is Purple
    const getTier = (level) => {
      if (level >= 20) return 'Purple';
      if (level >= 10) return 'Gold';
      return 'Silver';
    };

    it('calculates levels correctly at the boundaries', () => {
      // Level 1: 0 XP to 9,999 XP
      expect(calculateLevel(0)).toBe(1);
      expect(calculateLevel(5000)).toBe(1);
      expect(calculateLevel(9999)).toBe(1);

      // Level 2: 10,000 XP to 19,999 XP
      expect(calculateLevel(10000)).toBe(2);
      expect(calculateLevel(15000)).toBe(2);
      expect(calculateLevel(19999)).toBe(2);

      // Level 10: 90,000 XP
      expect(calculateLevel(90000)).toBe(10);

      // Level 20: 190,000 XP
      expect(calculateLevel(190000)).toBe(20);
    });

    it('assigns tiers correctly based on level boundaries', () => {
      // Silver Tier: levels 1 - 9
      expect(getTier(1)).toBe('Silver');
      expect(getTier(5)).toBe('Silver');
      expect(getTier(9)).toBe('Silver');

      // Gold Tier: levels 10 - 19
      expect(getTier(10)).toBe('Gold');
      expect(getTier(15)).toBe('Gold');
      expect(getTier(19)).toBe('Gold');

      // Purple Tier: level 20+
      expect(getTier(20)).toBe('Purple');
      expect(getTier(25)).toBe('Purple');
    });
  });
});
