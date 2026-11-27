/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase URL ou Anon Key ausentes. Usando fallback Mock/LocalStorage.");
}

// Helper to get local user
const getLocalUser = () => {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('codex_mock_user');
  return user ? JSON.parse(user) : null;
};

const emitMockPgChange = (table: string, eventType: string, newRow: any) => {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const bc = new BroadcastChannel('codex_mock_pg_changes');
    bc.postMessage({ table, eventType, new: newRow });
    bc.close();
  } catch {}
};

// Fallback Mock Client para funcionar sem Supabase configurado (com BroadcastChannel Realtime entre abas)
const mockSupabase = {
  auth: {
    getUser: async () => ({ data: { user: getLocalUser() }, error: null }),
    getSession: async () => ({
      data: {
        session: getLocalUser()
          ? { user: getLocalUser(), access_token: 'codex-local-mock-token' }
          : null,
      },
      error: null,
    }),
    signInWithPassword: async ({ email }: { email: string }) => {
      const user = { id: 'mock-id-123', email, user_metadata: { username: email.split('@')[0] } };
      localStorage.setItem('codex_mock_user', JSON.stringify(user));
      return { data: { user }, error: null };
    },
    signUp: async ({ email }: { email: string }) => {
      const user = { id: 'mock-id-123', email, user_metadata: { username: email.split('@')[0] } };
      localStorage.setItem('codex_mock_user', JSON.stringify(user));
      return { data: { user }, error: null };
    },
    signOut: async () => {
      localStorage.removeItem('codex_mock_user');
      return { error: null };
    },
    onAuthStateChange: (cb: any) => {
      const u = getLocalUser();
      cb(u ? "SIGNED_IN" : "SIGNED_OUT", u ? { user: u } : null);
      return { data: { subscription: { unsubscribe: () => {} } } };
    }
  },
  rpc: async (fnName: string, params?: Record<string, any>) => {
    if (typeof window === 'undefined') return { data: null, error: null };
    if (fnName === 'join_campaign_by_code') {
      const user = getLocalUser();
      if (!user) return { data: null, error: { message: 'Autenticação necessária' } };
      const code = String(params?.p_invite_code || '').trim().toUpperCase();
      const campaigns = JSON.parse(localStorage.getItem('codex_mock_campaigns') || '[]');
      const found = campaigns.find((c: any) => String(c.invite_code || '').trim().toUpperCase() === code);
      if (!found) {
        return { data: null, error: { message: 'Código de convite inválido' } };
      }
      const members = JSON.parse(localStorage.getItem('codex_mock_campaign_members') || '[]');
      const existingIdx = members.findIndex(
        (m: any) => m.campaign_id === found.id && m.user_id === user.id
      );
      const memberRecord = {
        campaign_id: found.id,
        user_id: user.id,
        character_id: params?.p_character_id || null,
        role: found.master_id === user.id ? 'master' : 'player',
        joined_at: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        members[existingIdx] = { ...members[existingIdx], ...memberRecord };
      } else {
        members.push(memberRecord);
      }
      localStorage.setItem('codex_mock_campaign_members', JSON.stringify(members));
      emitMockPgChange('campaign_members', 'INSERT', memberRecord);
      return { data: found.id, error: null };
    }
    return { data: null, error: null };
  },
  from: (table: string) => {
    return {
      select: () => {
        const qb: any = {
          _single: false,
          _maybeSingle: false,
          _filters: [] as {col: string, val: any}[],
          _inFilters: [] as {col: string, vals: any[]}[],
          _order: null as { col: string; ascending: boolean } | null,
          _limit: null as number | null,
          eq: (col: string, val: any) => { qb._filters.push({ col, val }); return qb; },
          in: (col: string, vals: any[]) => { qb._inFilters.push({ col, vals: Array.isArray(vals) ? vals : [] }); return qb; },
          order: (col: string, options?: any) => { qb._order = { col, ascending: options?.ascending !== false }; return qb; },
          limit: (val: number) => { qb._limit = val; return qb; },
          range: (from: number, to: number) => qb,
          single: () => { qb._single = true; return qb; },
          maybeSingle: () => { qb._maybeSingle = true; return qb; },
          then: (resolve: any) => {
            if (typeof window !== 'undefined') {
              let data = JSON.parse(localStorage.getItem(`codex_mock_${table}`) || '[]');
              qb._filters.forEach((f: any) => {
                data = data.filter((item: any) => item[f.col] === f.val);
              });
              qb._inFilters.forEach((inf: any) => {
                data = data.filter((item: any) => inf.vals.includes(item[inf.col]));
              });
              if (qb._order) {
                const { col, ascending } = qb._order;
                data = [...data].sort((a: any, b: any) => {
                  if (a[col] === b[col]) return 0;
                  return (a[col] > b[col] ? 1 : -1) * (ascending ? 1 : -1);
                });
              }
              if (qb._limit !== null) {
                data = data.slice(0, qb._limit);
              }
              if (qb._single || qb._maybeSingle) {
                resolve({ data: data.length > 0 ? data[0] : null, error: null });
              } else {
                resolve({ data, error: null });
              }
            } else {
              resolve({ data: (qb._single || qb._maybeSingle) ? null : [], error: null });
            }
          }
        };
        return qb;
      },
      insert: (rows: any[]) => {
        const execute = (single: boolean) => {
          if (typeof window === 'undefined') {
            return Promise.resolve({ data: single ? null : [], error: null });
          }

          const list = JSON.parse(localStorage.getItem(`codex_mock_${table}`) || '[]');
          const arr = Array.isArray(rows) ? rows : [rows];
          const newItems = arr.map(row => ({
            id: row.id || `local-${crypto.randomUUID()}`,
            created_at: row.created_at || new Date().toISOString(),
            ...row,
          }));
          localStorage.setItem(`codex_mock_${table}`, JSON.stringify([...list, ...newItems]));
          newItems.forEach((it) => emitMockPgChange(table, 'INSERT', it));
          return Promise.resolve({
            data: single ? (newItems[0] ?? null) : newItems,
            error: null,
          });
        };

        const selected = {
          then: (resolve: any, reject?: any) => execute(false).then(resolve, reject),
          single: () => ({
            then: (resolve: any, reject?: any) => execute(true).then(resolve, reject),
          }),
        };

        return {
          select: () => selected,
          then: (resolve: any, reject?: any) => execute(false).then(resolve, reject),
        };
      },
      update: (data: any) => ({
        eq: (col: string, val: any) => ({
          then: (cb: any) => {
            if (typeof window === 'undefined') return cb({ data: [], error: null });
            let list = JSON.parse(localStorage.getItem(`codex_mock_${table}`) || '[]');
            let updatedRow: any = null;
            list = list.map((item: any) => {
              if (item[col] === val) {
                updatedRow = { ...item, ...data };
                return updatedRow;
              }
              return item;
            });
            localStorage.setItem(`codex_mock_${table}`, JSON.stringify(list));
            if (updatedRow) emitMockPgChange(table, 'UPDATE', updatedRow);
            cb({ data: list.filter((i: any) => i[col] === val), error: null });
          }
        })
      }),
      delete: () => ({
        eq: (col: string, val: any) => ({
          then: (cb: any) => {
            if (typeof window === 'undefined') return cb({ error: null });
            const list = JSON.parse(localStorage.getItem(`codex_mock_${table}`) || '[]');
            localStorage.setItem(`codex_mock_${table}`, JSON.stringify(list.filter((i: any) => i[col] !== val)));
            cb({ error: null });
          }
        })
      }),
      upsert: (data: any, opts?: { onConflict?: string }) => {
        const execute = () => {
          if (typeof window === 'undefined') return Promise.resolve({ data: null, error: null });
          const list = JSON.parse(localStorage.getItem(`codex_mock_${table}`) || '[]');
          const rows = Array.isArray(data) ? data : [data];
          const conflictKey = opts?.onConflict || 'id';
          const nextList = [...list];

          rows.forEach((row) => {
            const idx = nextList.findIndex((existing: any) => existing[conflictKey] !== undefined && existing[conflictKey] === row[conflictKey]);
            if (idx >= 0) {
              nextList[idx] = { ...nextList[idx], ...row, updated_at: new Date().toISOString() };
              emitMockPgChange(table, 'UPDATE', nextList[idx]);
            } else {
              const created = { id: row.id || `local-${crypto.randomUUID()}`, ...row, updated_at: new Date().toISOString() };
              nextList.push(created);
              emitMockPgChange(table, 'INSERT', created);
            }
          });

          localStorage.setItem(`codex_mock_${table}`, JSON.stringify(nextList));
          return Promise.resolve({ data: rows, error: null });
        };

        return {
          select: () => ({
            single: () => ({ then: (resolve: any) => execute().then((r) => resolve({ data: r.data?.[0] ?? null, error: null })) }),
            then: (resolve: any) => execute().then(resolve),
          }),
          then: (resolve: any) => execute().then(resolve),
        };
      }
    };
  },
  channel: (channelName: string) => {
    const broadcastHandlers: { event: string; cb: (msg: any) => void }[] = [];
    const pgHandlers: { filter: any; cb: (payload: any) => void }[] = [];
    let bc: BroadcastChannel | null = null;
    let pgBc: BroadcastChannel | null = null;

    const chObj: any = {
      on: (type: string, filter: any, cb?: any) => {
        if (type === 'broadcast' && cb) {
          broadcastHandlers.push({ event: filter?.event || '*', cb });
        } else if (type === 'postgres_changes' && cb) {
          pgHandlers.push({ filter, cb });
        }
        return chObj;
      },
      subscribe: (statusCb?: (status: string) => void) => {
        if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
          bc = new BroadcastChannel(`codex_rt_${channelName}`);
          bc.onmessage = (ev) => {
            const msg = ev.data;
            broadcastHandlers.forEach((h) => {
              if (h.event === '*' || h.event === msg?.event) {
                h.cb(msg);
              }
            });
          };
          if (pgHandlers.length > 0) {
            pgBc = new BroadcastChannel('codex_mock_pg_changes');
            pgBc.onmessage = (ev) => {
              const msg = ev.data;
              pgHandlers.forEach((h) => {
                if (!h.filter?.table || h.filter.table === msg?.table) {
                  h.cb({ eventType: msg.eventType, new: msg.new });
                }
              });
            };
          }
        }
        if (statusCb) statusCb('SUBSCRIBED');
        return chObj;
      },
      send: async (msg: { type: string; event: string; payload: any }) => {
        if (bc) {
          bc.postMessage(msg);
        }
        return 'ok';
      },
      unsubscribe: async () => {
        bc?.close();
        pgBc?.close();
      }
    };
    return chObj;
  },
  removeChannel: async (ch: any) => {
    if (ch?.unsubscribe) await ch.unsubscribe();
  },
  storage: {
    from: () => ({
      upload: async () => ({ error: null }),
      getPublicUrl: (path: string) => ({ data: { publicUrl: `https://via.placeholder.com/500?text=Mock+Image` } })
    })
  }
};

// Em desenvolvimento local (localhost), usar mock por padrão salvo se NEXT_PUBLIC_USE_REAL_SUPABASE=true
const isBrowserLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const isLocalMockAuth =
  !supabaseUrl ||
  !supabaseAnonKey ||
  process.env.NEXT_PUBLIC_USE_MOCK_SUPABASE === 'true' ||
  (isBrowserLocalhost && process.env.NEXT_PUBLIC_USE_REAL_SUPABASE !== 'true');

export const supabase = !isLocalMockAuth
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (mockSupabase as any);

export async function getApiAuthHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const accessToken = data?.session?.access_token;
  if (accessToken === 'codex-local-mock-token') {
    return { 'X-Codex-Local-Mock': '1' };
  }
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}
