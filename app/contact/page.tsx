"use client";

import React, { useState } from 'react'

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-lg">
      <h1 className="text-3xl font-bold mb-4">Contact Us</h1>
      {submitted ? (
        <div className="text-green-600">Thank you for your message! We'll get back to you soon.</div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow">
          <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required className="w-full px-3 py-2 border rounded" />
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-3 py-2 border rounded" />
          <textarea placeholder="Message" value={message} onChange={e => setMessage(e.target.value)} required className="w-full px-3 py-2 border rounded" rows={4} />
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Send</button>
        </form>
      )}
    </div>
  )
} 