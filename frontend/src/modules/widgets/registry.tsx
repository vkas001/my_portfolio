import { lazy } from 'react';
import type { WidgetMeta } from '@/types';

const ProfileCard = lazy(() => import('@/modules/widgets/components/ProfileCard/ProfileCard'));
const SkillCloud = lazy(() => import('@/modules/widgets/components/SkillCloud/SkillCloud'));
const ProjectShowcase = lazy(() => import('@/modules/widgets/components/ProjectShowcase/ProjectShowcase'));
const GitHubStats = lazy(() => import('@/modules/widgets/components/GitHubStats/GitHubStats'));
const ContactQuick = lazy(() => import('@/modules/widgets/components/ContactQuick/ContactQuick'));
const ClockWidget = lazy(() => import('@/modules/widgets/components/ClockWidget/ClockWidget'));

export const WIDGET_DEFS: WidgetMeta[] = [
  {
    id: 'profile-card',
    name: 'Profile',
    description: 'Name, title and quick links',
    component: ProfileCard,
    defaultVariant: 'medium',
    variants: {
      small: { w: 192, h: 168 },
      medium: { w: 288, h: 216 },
      wide: { w: 408, h: 216 },
    },
    settings: [
      {
        key: 'showBio',
        label: 'Show bio',
        description: 'Display the short bio under the name.',
        type: 'toggle',
        defaultValue: true,
      },
      {
        key: 'showSocials',
        label: 'Show social links',
        description: 'Display profile links at the bottom of the card.',
        type: 'toggle',
        defaultValue: true,
      },
    ],
  },
  {
    id: 'skill-cloud',
    name: 'Skill Cloud',
    description: 'Top skills at a glance',
    component: SkillCloud,
    defaultVariant: 'medium',
    variants: {
      small: { w: 192, h: 168 },
      medium: { w: 288, h: 240 },
      large: { w: 360, h: 312 },
    },
    settings: [
      {
        key: 'maxSkills',
        label: 'Skills shown',
        description: 'How many top skills to display.',
        type: 'select',
        defaultValue: 6,
        options: [
          { value: 4, label: '4' },
          { value: 6, label: '6' },
          { value: 8, label: '8' },
          { value: 10, label: '10' },
        ],
      },
    ],
  },
  {
    id: 'project-showcase',
    name: 'Featured Project',
    description: 'Rotating featured projects',
    component: ProjectShowcase,
    defaultVariant: 'medium',
    variants: {
      medium: { w: 288, h: 240 },
      wide: { w: 408, h: 240 },
      large: { w: 360, h: 336 },
    },
    settings: [
      {
        key: 'featuredOnly',
        label: 'Featured only',
        description: 'Rotate featured projects only instead of every project.',
        type: 'toggle',
        defaultValue: true,
      },
      {
        key: 'rotateSeconds',
        label: 'Rotation',
        description: 'How often the featured project changes.',
        type: 'select',
        defaultValue: 5,
        options: [
          { value: 0, label: 'Off' },
          { value: 3, label: '3s' },
          { value: 5, label: '5s' },
          { value: 10, label: '10s' },
        ],
      },
    ],
  },
  {
    id: 'github-stats',
    name: 'GitHub Stats',
    description: 'Repos, stars and streaks',
    component: GitHubStats,
    defaultVariant: 'medium',
    variants: {
      small: { w: 192, h: 168 },
      medium: { w: 344, h: 320 },
      large: { w: 448, h: 400 },
    },
    settings: [
      {
        key: 'username',
        label: 'GitHub username',
        description: 'Username or profile URL. Leave blank to use the site default.',
        type: 'text',
        defaultValue: '',
        placeholder: 'e.g. octocat or github.com/octocat',
        maxLength: 120,
      },
      {
        key: 'showLanguages',
        label: 'Show languages',
        description: 'Display the top language bars.',
        type: 'toggle',
        defaultValue: true,
      },
      {
        key: 'showCalendar',
        label: 'Show contributions',
        description: 'Display the contribution calendar when available.',
        type: 'toggle',
        defaultValue: true,
      },
    ],
  },
  {
    id: 'contact-quick',
    name: 'Quick Contact',
    description: 'One-click contact actions',
    component: ContactQuick,
    defaultVariant: 'small',
    variants: {
      small: { w: 192, h: 168 },
      medium: { w: 288, h: 192 },
    },
    settings: [
      {
        key: 'showEmail',
        label: 'Email link',
        description: 'Show the mail action.',
        type: 'toggle',
        defaultValue: true,
      },
      {
        key: 'showGithub',
        label: 'GitHub link',
        description: 'Show the GitHub action when the profile has a link.',
        type: 'toggle',
        defaultValue: true,
      },
      {
        key: 'showLinkedin',
        label: 'LinkedIn link',
        description: 'Show the LinkedIn action when the profile has a link.',
        type: 'toggle',
        defaultValue: true,
      },
    ],
  },
  {
    id: 'clock',
    name: 'Clock',
    description: 'Local time and date',
    component: ClockWidget,
    defaultVariant: 'small',
    variants: {
      small: { w: 192, h: 144 },
      medium: { w: 288, h: 144 },
    },
    settings: [
      {
        key: 'format',
        label: 'Time format',
        description: 'Use the site clock setting or override it here.',
        type: 'select',
        defaultValue: 'inherit',
        options: [
          { value: 'inherit', label: 'Site' },
          { value: '12h', label: '12h' },
          { value: '24h', label: '24h' },
        ],
      },
      {
        key: 'showDate',
        label: 'Show date',
        description: 'Display the date under the time.',
        type: 'toggle',
        defaultValue: true,
      },
    ],
  },
];
