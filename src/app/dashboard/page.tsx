"use client";

import Spinner from "@/components/Spinner";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface Stats {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  totalUsers: number;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">
        Welcome, {session?.user?.name}
      </h1>

      {loading && <Spinner />}

      {!loading && stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Total Tickets</p>
            <p className="text-3xl font-bold text-gray-900">
              {stats.totalTickets}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Open</p>
            <p className="text-3xl font-bold text-green-600">
              {stats.openTickets}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">In Progress</p>
            <p className="text-3xl font-bold text-yellow-600">
              {stats.inProgressTickets}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Resolved</p>
            <p className="text-3xl font-bold text-blue-600">
              {stats.resolvedTickets}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <p className="text-sm text-gray-500">Closed</p>
            <p className="text-3xl font-bold text-gray-600">
              {stats.closedTickets}
            </p>
          </div>
          {session?.user?.role === "ADMIN" && (
            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              <p className="text-sm text-gray-500">Total Users</p>
              <p className="text-3xl font-bold text-purple-600">
                {stats.totalUsers}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
