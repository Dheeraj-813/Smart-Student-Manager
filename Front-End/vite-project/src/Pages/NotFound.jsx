import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gray-100 bg-cover bg-center flex flex-col items-center justify-center p-4">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
        404 - Page Not Found
      </h1>

      <p className="text-gray-700 mb-6 text-center">
        Sorry, the page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 transition"
      >
        Go to Home
      </Link>
    </div>
  );
};

export default NotFound;
