import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { token, logout, user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(()=>{ if (token) fetchProducts(); }, [token]);

  async function fetchProducts() {
    const res = await fetch('/api/products?search=' + encodeURIComponent(search), {
      headers: { Authorization: 'Bearer ' + token }
    });
    if (!res.ok) {
      if (res.status === 401) alert('Not authorized - please login');
      return;
    }
    const data = await res.json();
    setProducts(data);
  }

  return (
    <div>
      <header style={{display:'flex',alignItems:'center',gap:12}}>
        <h1>Product Catalog</h1>
        <nav style={{marginLeft:'auto'}}>
          <Link href="/">Home</Link> | <Link href="/add">Add</Link> | {user ? <a href="#" onClick={e=>{e.preventDefault();logout();}}>Logout</a> : <Link href="/login">Login</Link>}
        </nav>
      </header>

      <p>{user ? `Logged in as ${user.username}` : 'Not logged in'}</p>

      <div style={{maxWidth:700}}>
        <input placeholder="Search" value={search} onChange={e=>setSearch(e.target.value)} />
        <button onClick={fetchProducts}>Search</button>
      </div>

      <ul>
        {products.map(p=> <li key={p.id}>{p.name} — {p.description}</li>)}
      </ul>
    </div>
  );
}
