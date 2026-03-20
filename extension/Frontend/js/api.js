const API_BASE = "http://localhost:8000";

export async function apiRequest(path, method = "GET", body = null) {
  console.log(`API Request: ${method} ${path}`, body);
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : null
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return res.json();
}
