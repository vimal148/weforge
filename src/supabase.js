// src/lib/cpanelClient.js
const API_BASE = 'https://weforge.forgeops.in/public';

const TOKEN_KEY = 'app_token';
function getToken() { return localStorage.getItem(TOKEN_KEY); }
function setToken(t) { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); }

async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { data: null, error: data };
  return { data, error: null };
}

const _authListeners = [];

export const auth = {
  async signInWithPassword({ email, password }) {
    const res = await fetch(`${API_BASE}/auth_handler.php?action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (!res.ok) return { data: null, error: json };
    setToken(json.access_token);
    _authListeners.forEach(fn => fn('SIGNED_IN', { access_token: json.access_token, user: json.user }));
    return { data: { session: { access_token: json.access_token, user: json.user }, user: json.user }, error: null };
  },
  async signUp({ email, password, options }) {
    const res = await fetch(`${API_BASE}/auth_handler.php?action=register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name: options?.data?.name }),
    });
    const json = await res.json();
    if (!res.ok) return { data: null, error: json };
    setToken(json.access_token);
    return { data: { user: json.user }, error: null };
  },
  async signOut() {
    setToken(null);
    _authListeners.forEach(fn => fn('SIGNED_OUT', null));
    return { error: null };
  },
  async getSession() {
    const token = getToken();
    if (!token) return { data: { session: null }, error: null };
    const { data, error } = await apiFetch('/auth_handler.php?action=me');
    if (error) { setToken(null); return { data: { session: null }, error }; }
    return { data: { session: { access_token: token, user: data.user } }, error: null };
  },
  async getUser() {
    const { data, error } = await apiFetch('/auth_handler.php?action=me');
    if (error) return { data: { user: null }, error };
    return { data: { user: data.user }, error: null };
  },
  onAuthStateChange(callback) {
    _authListeners.push(callback);
    this.getSession().then(({ data }) => {
      if (data.session) callback('SIGNED_IN', data.session);
    });
    return {
      data: { subscription: { unsubscribe: () => {
        const i = _authListeners.indexOf(callback);
        if (i > -1) _authListeners.splice(i, 1);
      }}},
    };
  },
};

class QueryBuilder {
  constructor(table) {
    this._table = table;
    this._method = 'GET';
    this._body = null;
    this._filters = {};
    this._single = false;
  }
  select(_columns = '*') { this._method = 'GET'; return this; }
  eq(column, value) { this._filters[column] = value; return this; }
  single() { this._single = true; return this; }
  insert(data) { this._method = 'POST'; this._body = data; return this; }
  upsert(data, _opts) { this._method = 'POST'; this._body = data; return this; }
  update(data) { this._method = 'PUT'; this._body = data; return this; }
  delete() { this._method = 'DELETE'; return this; }
  in(column, values) {
    if (this._method === 'DELETE') this._body = { ids: values };
    else this._filters[column] = values.join(',');
    return this;
  }
  then(resolve, reject) { return this._execute().then(resolve, reject); }
  async _execute() {
    const params = new URLSearchParams({ table: this._table });
    Object.entries(this._filters).forEach(([k, v]) => params.set(k, v));
    const path = `/data.php?${params}`;
    try {
      const res = await apiFetch(path, {
        method: this._method,
        body: ['POST','PUT','DELETE'].includes(this._method) ? this._body : undefined,
      });
      if (res.error) return { data: null, error: res.error };
      let rows = res.data;
      if (this._single) {
        const single = Array.isArray(rows) ? rows[0] ?? null : rows;
        return { data: single, error: null };
      }
      return { data: rows ?? [], error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  }
}

export const supabase = {
  auth,
  from(table) { return new QueryBuilder(table); },
};

export default supabase;