// Forge resolver for the admin page; definitions come from src/admin.ts.
import Resolver from '@forge/resolver';
import { adminApi } from './admin';

const api = adminApi();
const resolver = new Resolver();
resolver.define('getAdminState', () => api.getAdminState());
resolver.define('saveTerms', ({ payload }) => api.saveTerms(payload as { terms?: unknown }));
resolver.define('resetTerms', () => api.resetTerms());
resolver.define('saveInstallation', ({ payload }) => api.saveInstallation(payload as { installation?: unknown; id?: unknown }));
resolver.define('deleteInstallation', ({ payload }) => api.deleteInstallation(payload as { id?: unknown }));

export const adminHandler = resolver.getDefinitions();
