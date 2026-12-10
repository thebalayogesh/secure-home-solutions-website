import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-800 px-4 text-center">
      <h1 className="text-6xl md:text-7xl font-extrabold text-blue-600 mb-4">
        404
      </h1>
      <h2 className="text-2xl md:text-3xl font-semibold mb-2">
        Oops! Page not found
      </h2>
      <p className="text-gray-600 mb-6 max-w-md">
        The page or model you are looking for does not exist or may have moved.
        Explore our current catalog or head back to the homepage.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-4">
        <Link
          href="/products"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 transition"
        >
          Browse Products
        </Link>
        <Link
          href="/"
          className="bg-white text-gray-800 border border-gray-300 px-6 py-3 rounded-lg shadow-sm hover:bg-gray-100 transition"
        >
          Go to Home
        </Link>
      </div>
    </div>
  );
}