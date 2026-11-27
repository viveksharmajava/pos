import { http } from './http';
import type { PosCustomer, PosSession } from '@/types/pos';

interface LoginResponse {
  username: string;
  partyId?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  roles?: string[];
  authHeader: string;
}

interface PersonPage {
  content?: Array<{
    partyId: string;
    firstName?: string;
    lastName?: string;
    userLoginId?: string;
    // phone may appear under different shapes depending on party enrichment
    [key: string]: unknown;
  }>;
}

export async function loginCashier(username: string, password: string): Promise<PosSession> {
  // Same-origin BFF avoids CORS (POS runs on :3001; Party CORS previously only allowed :3000/:5173).
  const data = await http<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: { username, password },
  });
  return {
    username: data.username,
    partyId: data.partyId,
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    roles: data.roles ?? [],
    authHeader: data.authHeader,
  };
}

export async function searchCustomers(
  q: string,
  authHeader: string,
): Promise<PosCustomer[]> {
  const value = q.trim();
  if (!value) return [];
  const page = await http<PersonPage>('/api/party/persons/find', {
    method: 'POST',
    authHeader,
    body: {
      value,
      field: 'firstName',
      operator: 'contains',
      ignoreCase: true,
      page: 0,
      size: 20,
      criteria: [
        { field: 'firstName', operator: 'contains', value, ignoreCase: true },
        { field: 'lastName', operator: 'contains', value, ignoreCase: true },
        { field: 'userLoginId', operator: 'contains', value, ignoreCase: true },
        { field: 'phone', operator: 'contains', value, ignoreCase: true },
      ],
    },
  });
  return (page.content || []).map((p) => ({
    partyId: p.partyId,
    firstName: p.firstName,
    lastName: p.lastName,
    email: typeof p.userLoginId === 'string' ? p.userLoginId : undefined,
    mobile: typeof p.phone === 'string' ? p.phone : undefined,
  }));
}

/** Reuses existing Party registration API (RegisterRequest). */
export async function registerCustomer(
  input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    mobile?: string;
  },
  authHeader: string,
): Promise<PosCustomer> {
  const data = await http<LoginResponse>('/api/party/auth/register', {
    method: 'POST',
    authHeader,
    body: input,
  });
  return {
    partyId: data.partyId || data.username,
    firstName: data.firstName || input.firstName,
    lastName: data.lastName || input.lastName,
    email: data.email || input.email,
    mobile: input.mobile,
  };
}
