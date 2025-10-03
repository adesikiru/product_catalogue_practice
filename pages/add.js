import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';

export default function Add() {
  const { token } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name:'', description:'', price:'' });

  async function submit(e) {
    e.preventDefault();
    if (!token) return alert('Please login first');
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ name: form.name, description: form.description, price: parseFloat(form.price || 0) })
    });
    if (!res.ok) return alert('Failed to create');
    router.push('/');
  }

  return (
    <div>
      <header style={{display:'flex',alignItems:'center',gap:12}}>
        <h1>Add Product</h1>
        <nav style={{marginLeft:'auto'}}>
          <Link href="/">Home</Link> | <Link href="/login">Login</Link>
        </nav>
      </header>

      <form onSubmit={submit} style={{maxWidth:600}}>
        <div><label>Name</label><input required value={form.name} onChange={e=>setForm({...form, name:e.target.value})} /></div>
        <div><label>Description</label><textarea value={form.description} onChange={e=>setForm({...form, description:e.target.value})} /></div>
        <div><label>Price</label><input type="number" step="0.01" value={form.price} onChange={e=>setForm({...form, price:e.target.value})} /></div>
        <button type="submit">Create</button>
      </form>
    </div>
  );
}
