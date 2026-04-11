"use client";

import Spinner from "@/components/Spinner";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

interface Ticket {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string | null;
  createdAt: string;
  createdBy: { name: string; email: string };
  assignedTo: { name: string; email: string } | null;
}

export default function TicketsPage() {
  const { data: session } = useSession();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const isAgent = session?.user?.role === "AGENT";
  const isAdmin = session?.user?.role === "ADMIN";

  const fetchTickets = async () => {
    const url =
      isAgent || isAdmin ? "/api/tickets?view=assigned" : "/api/tickets";
    const res = await fetch(url);
    const data = await res.json();
    setTickets(data);
    setFetching(false);
  };

  useEffect(() => {
    if (session) fetchTickets();
  }, [session]);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });

    setTitle("");
    setDescription("");
    setShowForm(false);
    setLoading(false);
    fetchTickets();
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800";
      case "IN_PROGRESS":
        return "bg-yellow-100 text-yellow-800";
      case "RESOLVED":
        return "bg-blue-100 text-blue-800";
      case "CLOSED":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const priorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-100 text-red-800";
      case "HIGH":
        return "bg-orange-100 text-orange-800";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800";
      case "LOW":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const pageTitle = isAgent || isAdmin ? "My Assigned Tickets" : "My Tickets";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{pageTitle}</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition text-sm"
        >
          {showForm ? "Cancel" : "New Ticket"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6 space-y-4"
        >
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition text-sm disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Ticket"}
          </button>
        </form>
      )}

      {fetching && <Spinner />}

      {!fetching && (
        <div className="space-y-3">
          {tickets.length === 0 && (
            <p className="text-gray-500">
              {isAgent || isAdmin
                ? "No tickets assigned to you."
                : "No tickets yet."}
            </p>
          )}
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">{ticket.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {ticket.description}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${statusColor(ticket.status)}`}
                  >
                    {ticket.status}
                  </span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${priorityColor(ticket.priority)}`}
                  >
                    {ticket.priority}
                  </span>
                  {ticket.category && (
                    <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-800">
                      {ticket.category}
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-3 text-xs text-gray-400 flex gap-4">
                <span>By: {ticket.createdBy.name}</span>
                {ticket.assignedTo && (
                  <span>Assigned: {ticket.assignedTo.name}</span>
                )}
                <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
