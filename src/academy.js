// The home page picker reads the profession list. Courses, dates, fees and sign-in live in the Academy's own site.
import { PROFESSIONS } from './data/professions.js';

export const ACADEMY_URL = 'https://academy.mountech.com.np';
export const slug = t => t.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const professions = PROFESSIONS.map(p => ({ ...p, slug: slug(p.t) }));
