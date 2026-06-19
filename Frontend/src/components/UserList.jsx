const COLORS = [
  "bg-blue-200 text-blue-800",
  "bg-green-200 text-green-800",
  "bg-purple-200 text-purple-800",
  "bg-pink-200 text-pink-800",
  "bg-yellow-200 text-yellow-800",
  "bg-indigo-200 text-indigo-800",
];

function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function UserList({ users, currentUser }) {
  return (
    <aside className="h-full w-1/4 bg-amber-50 rounded-lg p-4 flex flex-col gap-3 overflow-y-auto">
      <h2 className="text-base font-semibold text-gray-700">
        Active Users ({users.length})
      </h2>
      <ul className="flex flex-col gap-2">
        {users.map((user, index) => (
          <li
            key={user.clientId ?? index}
            className="flex items-center gap-2"
          >
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                COLORS[index % COLORS.length]
              }`}
            >
              {getInitials(user.name)}
            </span>
            <span className="text-sm text-gray-800 truncate">
              {user.name}
              {user.name === currentUser && (
                <span className="ml-1 text-xs text-gray-400">(you)</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
