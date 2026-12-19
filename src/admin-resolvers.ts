// Forge resolver for the admin page; definitions come from src/admin.ts.
import Resolver from '@forge/resolver';
import { adminApi } from './admin';
import { loadRequest, sampleApi } from './sample';

const api = adminApi();
const sample = sampleApi();
const resolver = new Resolver();
resolver.define('getAdminState', () => api.getAdminState());
resolver.define('saveTerms', ({ payload }) => api.saveTerms(payload as { terms?: unknown }));
resolver.define('resetTerms', () => api.resetTerms());
resolver.define('saveInstallation', ({ payload }) => api.saveInstallation(payload as { installation?: unknown; id?: unknown }));
resolver.define('deleteInstallation', ({ payload }) => api.deleteInstallation(payload as { id?: unknown }));

resolver.define('getSampleState', () => sample.getState());
resolver.define('loadSample', ({ payload, context }) => sample.load(loadRequest(payload, context)));
resolver.define('removeSample', () => sample.remove());
resolver.define('restoreSample', () => sample.restore());

export const adminHandler = resolver.getDefinitions();
