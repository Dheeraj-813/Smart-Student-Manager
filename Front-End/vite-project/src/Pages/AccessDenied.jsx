
import AccessDeniedImg from "../Assets/AccessDenied.png";

const AccessDenied = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4">
      <img
        src={AccessDeniedImg}
        alt="Access denied illustration"
        className="w-3/4 sm:w-1/2 md:w-1/3 max-w-md mb-4"
      />
    </div>
  );
};

export default AccessDenied;
