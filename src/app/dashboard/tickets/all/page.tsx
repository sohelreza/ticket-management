"use client";

import Spinner from "@/components/Spinner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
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
  assignedToId: string | null;
}

interface Agent {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function AllTicketsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (session?.user?.role !== "ADMIN" && session?.user?.role !== "AGENT") {
      router.push("/dashboard");
      return;
    }
    fetchTickets();
    fetchAgents();
  }, [session, router]);

  const fetchTickets = async () => {
    const res = await fetch("/api/tickets");
    if (res.ok) setTickets(await res.json());
    setFetching(false);
  };

  const fetchAgents = async () => {
    const res = await fetch("/api/users/agents");
    if (res.ok) setAgents(await res.json());
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchTickets();
  };

  const assignTicket = async (id: string, assignedToId: string) => {
    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedToId: assignedToId || null }),
    });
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

  const filtered = filterStatus
    ? tickets.filter((t) => t.status === filterStatus)
    : tickets;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">All Tickets</h1>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {fetching && <Spinner />}

      {!fetching && (
        <div className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-gray-500">No tickets found.</p>
          )}
          {filtered.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white p-4 rounded-lg shadow-sm border border-gray-200"
            >
              <div className="flex items-start justify-between mb-3">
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

              <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`status-${ticket.id}`}
                    className="text-xs text-gray-500"
                  >
                    Status:
                  </label>
                  <select
                    id={`status-${ticket.id}`}
                    value={ticket.status}
                    onChange={(e) => updateStatus(ticket.id, e.target.value)}
                    className="text-xs border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`assign-${ticket.id}`}
                    className="text-xs text-gray-500"
                  >
                    Assign:
                  </label>
                  <select
                    id={`assign-${ticket.id}`}
                    value={ticket.assignedToId || ""}
                    onChange={(e) => assignTicket(ticket.id, e.target.value)}
                    className="text-xs border border-gray-300 rounded px-2 py-1"
                  >
                    <option value="">Unassigned</option>
                    {agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-xs text-gray-400 ml-auto flex gap-4">
                  <span>By: {ticket.createdBy.name}</span>
                  <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
