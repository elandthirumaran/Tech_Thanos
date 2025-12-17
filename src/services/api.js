const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export async function login(identifier, password){
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password })
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}
