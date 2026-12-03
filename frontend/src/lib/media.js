import publishedConfig from '../../../shared/media.json' with { type: 'json' };
import serviceBackgrounds from '../../../shared/service-backgrounds.json' with { type: 'json' };
import { href } from './site.js';
export const media = structuredClone({ ...publishedConfig, services: { ...serviceBackgrounds, ...publishedConfig.services } });
export const serviceIds = ['web','games','software','telegram','ai','backend','database','admin','ui','accounts','commerce','custom'];
export const mediaUrl = path => href(path);
export const getProjectMedia = slug => media.projects?.[slug] || {};
