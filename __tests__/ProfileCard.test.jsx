import React from 'react';
import { render, screen } from '@testing-library/react';
import ProfileCard from '../components/Social/ProfileCard';

describe('ProfileCard Component', () => {
  const silverProfile = {
    handle: 'hatchling_dev',
    full_name: 'Jane Doe',
    hatchling_level: 5,
    xp_points: 52000,
    current_streak: 2,
    tier: 'Silver',
  };

  const goldProfile = {
    handle: 'gold_master',
    full_name: 'John Doe',
    hatchling_level: 14,
    xp_points: 142000,
    current_streak: 8, // should trigger 7-day streak badge
    tier: 'Gold',
  };

  it('renders basic profile information correctly for Silver Tier', () => {
    render(<ProfileCard profile={silverProfile} />);

    expect(screen.getByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('@hatchling_dev')).toBeInTheDocument();
    expect(screen.getByText('⭐ Level 5')).toBeInTheDocument();
    expect(screen.getByText('Silver Tier')).toBeInTheDocument();
    
    // 52000 XP means 2000 XP in current level (2000 / 10000 = 20%)
    expect(screen.getByText(/52,000 XP · 20%/)).toBeInTheDocument();
    
    // Voice Pro badge should be visible (since level >= 3)
    expect(screen.getByText('🎙️')).toBeInTheDocument();
    expect(screen.getByText('Voice Pro')).toBeInTheDocument();
    
    // 7-Day streak badge should NOT be visible (streak < 7)
    expect(screen.queryByText('🔥')).not.toBeInTheDocument();
  });

  it('renders dynamic tier styles and 7-day streak badge for Gold Tier', () => {
    render(<ProfileCard profile={goldProfile} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Gold Tier')).toBeInTheDocument();
    
    // 7-day streak badge should be visible (streak >= 7)
    expect(screen.getByText('🔥')).toBeInTheDocument();
    expect(screen.getByText('7-Day Streak')).toBeInTheDocument();

    // Speed Champ badge should be visible (level >= 10)
    expect(screen.getByText('⚡')).toBeInTheDocument();
    expect(screen.getByText('Speed Champ')).toBeInTheDocument();
  });
});
