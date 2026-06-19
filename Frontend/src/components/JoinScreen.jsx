import { useState } from "react";

export default function JoinScreen({ onJoin }) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = inputValue.trim();
    if (!name) return;
    window.history.pushState({}, "", `?username=${encodeURIComponent(name)}`);
    onJoin(name);
  };

  return (
    <div className="h-screen w-full bg-gray-950 flex items-center justify-center">
      <div className="bg-amber-50 p-6 rounded-lg w-80 shadow-lg">
        <h2 className="text-lg font-bold mb-4">Enter your name to join</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Your name"
            className="border border-gray-300 rounded-lg p-2 w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
            autoFocus
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="bg-blue-500 disabled:bg-blue-300 text-white py-2 px-4 rounded-lg mt-1 transition-colors"
          >
            Join Session
          </button>
        </form>
      </div>
    </div>
  );
}
