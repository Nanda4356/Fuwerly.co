"use client";

import { useState } from "react";
import axios from "axios";

export default function ContactSection() {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const form = new FormData(e.target);

    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      message: form.get("message"),
    };

    try {
      const res = await axios.post("http://localhost:2000/contact", payload);

      alert("Pesan berhasil dikirim!");
      e.target.reset();
    } catch (err) {
      console.error(err);
      alert("Gagal mengirim pesan.");
    }

    setLoading(false);
  };

  return (
    <section className="min-h-screen w-full bg-black text-white py-20 px-6" id="contact">
      <div className="max-w-6xl mx-auto bg-[#111] rounded-2xl p-10 md:p-14 shadow-xl">

        <h2 className="text-3xl font-bold mb-2">Kirimkan Pesan</h2>
        <div className="h-[2px] bg-white/20 mb-6" />

        <form className="space-y-6" onSubmit={handleSubmit}>
          
          <div>
            <label className="block mb-1 text-sm">Nama Lengkap</label>
            <input
              name="name"
              type="text"
              required
              placeholder="Nama Anda"
              className="w-full bg-[#1c1c1c] border border-white/10 text-white px-4 py-3 rounded-xl"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm">Email</label>
            <input
              name="email"
              type="email"
              required
              placeholder="email@contoh.com"
              className="w-full bg-[#1c1c1c] border border-white/10 text-white px-4 py-3 rounded-xl"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm">Pesan Anda</label>
            <textarea
              name="message"
              rows={6}
              required
              placeholder="Jelaskan kebutuhan Anda..."
              className="w-full bg-[#1c1c1c] border border-white/10 text-white px-4 py-3 rounded-xl resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black py-3 rounded-xl font-semibold text-lg hover:bg-gray-200 transition"
          >
            {loading ? "Mengirim..." : "Kirim Pesan"}
          </button>
        </form>

      </div>
    </section>
  );
}
