// Facts used on more than one page. Change them here once.
export const MAIL = { main: 'mountechsolutions@gmail.com', academy: 'aimldsn@gmail.com' };
export const NAV = [
  ['/consulting', 'Consulting'],
  ['/applied-ai', 'Applied AI'],
  ['/research', 'Research'],
  ['/academy', 'Academy'],
  ['/community', 'Community'],
  ['/about', 'About'],
];
export const ACADEMY = [
  ['/academy/courses', 'Online courses'],
  ['/academy/schools', 'AI in School'],
  ['/academy/training', 'Training for organisations'],
  ['/academy/professions', 'AI for professions'],
  ['/academy/certification', 'Certification'],
];
// Contact form topics. Academy and Community messages go to the Academy inbox.
export const TOPICS = ['Tech consulting', 'Applied AI', 'Research partnership', 'Academy', 'Community / MLDSN'];
export const isAcademy = topic => /academy|community/i.test(topic);
// Shown on Home and Community. After `start` + 2 hours Home hides it and Community labels it as past.
export const EVENT = {
  title: 'Agentic AI: from chatbots to systems that act',
  url: 'https://mldsnnepal.org/events/agentic-ai-systems-that-act',
  start: '2027-01-10T17:00:00+05:45',
  text: 'Free online webinar, Sunday 10 January 2027, 17:00 Nepal time. Speaker: Dr. Jhanak Parajuli.',
};
export const SOCIAL = [
  ['LinkedIn', 'https://www.linkedin.com/company/mountech-solutions-inc/'],
  ['GitHub', 'https://github.com/mountechsolutions'],
  ['YouTube', 'https://www.youtube.com/@mountechsolution918'],
  ['Facebook', 'https://www.facebook.com/mountechsolution/'],
  ['X', 'https://x.com/MountechL'],
];
