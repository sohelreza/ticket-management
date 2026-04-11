import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">TicketFlow</h1>
        <p className="text-gray-600 mb-8">
          AI-powered customer ticket management. Tickets are automatically
          classified by category and priority using AI.
        </p>
        <Link
          href="/login"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition inline-block"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}
