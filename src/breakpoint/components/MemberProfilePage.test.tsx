import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOARD_MEMBERS } from '../data';
import { MEMBER_PROFILES } from '../memberProfiles';
import { MemberProfilePage } from './MemberProfilePage';

vi.mock('../lib/motion', () => ({
  gsap: {},
  prefersReducedMotion: () => true,
}));

afterEach(cleanup);

describe('IMPACT individual member profiles', () => {
  it.each(BOARD_MEMBERS)('shows the PDF profile for $name', (member) => {
    const profile = MEMBER_PROFILES[member.id];
    const onBack = vi.fn();
    const onNavigateToMember = vi.fn();
    render(
      <MemberProfilePage
        memberId={member.id}
        onBack={onBack}
        onNavigateToMember={onNavigateToMember}
      />,
    );

    expect(screen.getByRole('heading', { level: 1, name: member.name })).toBeInTheDocument();
    expect(screen.getByText(profile.eyebrow)).toBeInTheDocument();
    expect(screen.getByText(member.role)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: `Portrait de ${member.name}` }))
      .toHaveAttribute('src', member.image);
    expect(screen.getByRole('heading', { name: 'Présentation' })).toBeInTheDocument();

    profile.presentation.forEach((paragraph) => {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    });

    profile.contributions.forEach((contribution) => {
      expect(screen.getByRole('heading', { name: contribution.area })).toBeInTheDocument();
      expect(screen.getByText(contribution.detail)).toBeInTheDocument();
    });

    if (profile.highlight) {
      expect(screen.getByRole('heading', { name: profile.highlight.title })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: profile.highlight.imageAlt }))
        .toHaveAttribute('src', profile.highlight.image);
    }
  });
});
