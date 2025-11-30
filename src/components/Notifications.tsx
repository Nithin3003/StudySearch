import React from 'react';
import { Bell } from 'lucide-react';

export default function Notifications() {
  return (
    <div className="relative">
      <button
        className="relative p-2 text-gray-700 hover:text-indigo-600 rounded-full hover:bg-gray-100"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
      </button>
    </div>
  );
}