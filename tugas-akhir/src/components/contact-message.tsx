"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { X } from "lucide-react";

export default function ContactMessagesCard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const API_URL = "http://localhost:2000";

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/dashboard/contacts`);
      console.log("✅ Messages loaded:", res.data);
      setMessages(res.data);
    } catch (err) {
      console.error("❌ Error loading messages:", err);
      alert(`Gagal memuat pesan: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function deleteMessage(id) {
    if (!window.confirm("Yakin ingin menghapus pesan ini?")) {
      return;
    }

    try {
      setDeleting(id);
      const res = await axios.delete(`${API_URL}/dashboard/contacts/${id}`);
      console.log("✅ Message deleted:", res.data);
      
      // Refresh list setelah delete
      setMessages(messages.filter(msg => msg.id !== id));
      setSelectedMessage(null);
      alert("Pesan berhasil dihapus");
    } catch (err) {
      console.error("❌ Error deleting message:", err);
      alert(`Gagal menghapus pesan: ${err.response?.data?.error || err.message}`);
    } finally {
      setDeleting(null);
    }
  }

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <p className="text-lg text-gray-600">Loading pesan...</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-neutral-50 rounded-lg">
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-3xl font-bold text-neutral-800">Pesan Masuk</h2>
        <span className="text-sm text-gray-600">Total: {messages.length} pesan</span>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center border border-neutral-200">
          <p className="text-gray-600 text-lg">Belum ada pesan yang masuk.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition cursor-pointer"
              onClick={() => setSelectedMessage(msg)}
            >
              {/* Header */}
              <div className="mb-4 pb-4 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-800">{msg.name}</h3>
                <p className="text-sm text-gray-500 break-all">{msg.email}</p>
              </div>

              {/* Message Preview */}
              <p className="text-gray-700 whitespace-pre-wrap mb-4 line-clamp-4 h-24">
                {msg.message}
              </p>

              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-gray-200 flex justify-between items-center">
                <span className="text-xs text-gray-500">
                  {new Date(msg.createdAt).toLocaleString("id-ID")}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMessage(msg.id);
                  }}
                  disabled={deleting === msg.id}
                  className={`px-3 py-1 text-white text-xs rounded-lg font-medium transition ${
                    deleting === msg.id
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-black hover:bg-gray-600 active:scale-95"
                  }`}
                >
                  {deleting === msg.id ? "Menghapus..." : "Hapus"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal View Detail */}
      {selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-start rounded-t-2xl">
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-800">{selectedMessage.name}</h2>
                <p className="text-gray-600 mt-1">{selectedMessage.email}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(selectedMessage.createdAt).toLocaleString("id-ID")}
                </p>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-gray-500 hover:text-gray-700 transition ml-4"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <p className="text-gray-800 whitespace-pre-wrap leading-relaxed">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setSelectedMessage(null)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg font-medium hover:bg-gray-300 transition"
              >
                Tutup
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMessage(selectedMessage.id);
                }}
                disabled={deleting === selectedMessage.id}
                className={`px-4 py-2 text-white rounded-lg font-medium transition ${
                  deleting === selectedMessage.id
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-600 active:scale-95"
                }`}
              >
                {deleting === selectedMessage.id ? "Menghapus..." : "Hapus Pesan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}