import { useState, useEffect, useRef } from "react";

const API = "https://weforge.forgeops.in/public";
const TOKEN_KEYS = ["forge_token", "app_token"];
const getToken = () => TOKEN_KEYS.map(key => localStorage.getItem(key)).find(Boolean);
const setToken = (token) => {
  TOKEN_KEYS.forEach(key => {
    if (token) localStorage.setItem(key, token);
    else localStorage.removeItem(key);
  });
  window.dispatchEvent(new Event("forge-auth-changed"));
};

export const clearApiToken = () => setToken(null);

export const loginApi = async (login, password) => {
  const res = await fetch(`${API}/auth_handler.php?action=login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: login, username: login, login, password })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { data: null, error: data || { message: "Login failed" } };
  const token = data.access_token || data.token;
  if (token) setToken(token);
  return { data, error: null };
};

export const apiCall = async (method, path, body) => {
  try {
    const table = path.replace(/^\//, '').replace(/\/sync$/, '');
    const idParam = (method === 'PUT' || method === 'DELETE') && body?.id
      ? `&id=${body.id}`
      : '';
    const res = await fetch(`${API}/data.php?table=${table}${idParam}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {})
      },
      body: body && method !== 'GET' ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    try { return JSON.parse(text); }
    catch {
      console.error("Non-JSON response:", text);
      return null;
    }
  } catch (e) {
    console.error("API error:", e);
    return null;
  }
};

export const saveRecord = async (table, record) => {
  if (!record.id) return await apiCall("POST", `/${table}`, record);
  return await apiCall("PUT", `/${table}`, record);
};

export const deleteRecord = async (table, id) => {
  return await apiCall("DELETE", `/${table}`, { id });
};

export function useApiTable(table, seed = [], publicTable = false) {
  const [data, setData] = useState(seed);
  const [loaded, setLoaded] = useState(false);
  const loadedRef = useRef(false);
  const prevDataRef = useRef([]);

  const loadData = () => {
    const token = getToken();
    if (!token && !publicTable) {
      setLoaded(true);
      loadedRef.current = true;
      return;
    }
    apiCall("GET", `/${table}`)
      .then(res => {
        const freshData = Array.isArray(res) && res.length ? res : seed;
        setData(freshData);
        prevDataRef.current = freshData;
        loadedRef.current = true;
        setLoaded(true);
      })
      .catch(() => {
        setData(seed);
        prevDataRef.current = seed;
        loadedRef.current = true;
        setLoaded(true);
      });
  };

  useEffect(() => {
    loadedRef.current = false;
    setLoaded(false);

    if (publicTable || getToken()) {
      loadData();
    } else {
      const handler = () => {
        if (getToken()) loadData();
      };
      window.addEventListener("forge-auth-changed", handler);
      return () => window.removeEventListener("forge-auth-changed", handler);
    }
  }, [table]);

  const setDataAndSync = (updater) => {
    setData(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;

      if (!loadedRef.current) return next;
      if (!getToken()) return next;

      (async () => {
        if (!Array.isArray(next)) return;
        const prevArr = Array.isArray(prev) ? prev : [];
        const prevIds = new Set(prevArr.map(r => r.id));
        const nextIds = new Set(next.map(r => r.id));

        // INSERT new records
        for (const row of next) {
          if (!row.id) continue;
          if (!prevIds.has(row.id)) {
            console.log(`Inserting ${table}:`, row.id);
            const result = await apiCall("POST", `/${table}`, row);
            console.log(`Insert result:`, result);
          }
        }

        // UPDATE only changed records
        for (const row of next) {
          if (!row.id) continue;
          if (prevIds.has(row.id)) {
            const prevRow = prevArr.find(r => r.id === row.id);
            if (JSON.stringify(prevRow) !== JSON.stringify(row)) {
              console.log(`Updating ${table}:`, row.id);
              const result = await apiCall("PUT", `/${table}`, row);
              console.log(`Update result:`, result);
            }
          }
        }

        // DELETE removed records
        const toDelete = [...prevIds].filter(id => !nextIds.has(id));
        for (const id of toDelete) {
          console.log(`Deleting ${table}:`, id);
          const result = await apiCall("DELETE", `/${table}`, { id });
          console.log(`Delete result:`, result);
        }
      })();

      return next;
    });
  };

  const refresh = () => {
    loadedRef.current = false;
    setLoaded(false);
    loadData();
  };

  return [data, setDataAndSync, loaded, refresh];
}

export const updateUserPassword = async (userId, newPassword) => {
  const result = await apiCall("PUT", "/users", {
    id: userId,
    password: newPassword,
    must_change_password: 0,
    mustChangePassword: false
  });
  console.log("Password update result:", result);
  return result;
};