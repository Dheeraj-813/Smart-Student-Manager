import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Pages/Home";
import NotFound from "./Pages/NotFound";
import PublicLayout from "./Layouts/PublicLayout";
import Student from "./Pages/Student";
import DashBoardLayout from "./Layouts/DashBoardLayout";
import StudentReportLayout from "./Layouts/StudentReportLayout";
import AddStudent from "./Pages/AddStudent";
import DashBoard from "./Pages/DashBoard";
import AdminLoginPage from "./Pages/AdminLoginPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import EditStudent from "./Pages/EditStudent";
import StudentReport from "./Components/StudentReport";
import { AuthProvider } from "./Context/AuthContext";
import { ThemeProvider } from "./Context/ThemeContext";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Report from "./Pages/Report";
import RoleBasedRoute from "./Routes/RoleBasedRoute";
import AccessDenied from "./Pages/AccessDenied";
import MyProfile from "./Pages/MyProfile";
import ChangePassword from "./Pages/ChangePassword";
import ForgotPassword from "./Pages/ForgotPassword";
import ResetPassword from "./Pages/ResetPassword";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
            </Route>

            {/* Login Page */}
            <Route path="/LoginForm" element={<AdminLoginPage />} />
            {/* Forgot / Reset Password Pages */}
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/ResetPassword/:token" element={<ResetPassword />} />

            {/* Protected Dashboard */}
            <Route element={<ProtectedRoute />}>
              <Route
                element={
                  <RoleBasedRoute
                    allowedRoles={["admin", "teacher", "student"]}
                  />
                }
              >
                <Route path="/dashboard" element={<DashBoardLayout />}>
                  {/* Default Dashboard: /dashboard */}
                  <Route index element={<DashBoard />} />
                  {/* My Profile: Admin, Teacher and Student */}
                  <Route path="profile" element={<MyProfile />} />
                  <Route path="change-password" element={<ChangePassword />} />

                  {/* Admin and Teacher Only */}
                  <Route
                    element={
                      <RoleBasedRoute allowedRoles={["admin", "teacher"]} />
                    }
                  >
                    <Route path="Student" element={<Student />} />
                    <Route path="EditStudent/:id" element={<EditStudent />} />
                    <Route path="reports" element={<Report />} />
                  </Route>

                  {/* Admin Only */}
                  <Route element={<RoleBasedRoute allowedRoles={["admin"]} />}>
                    <Route path="AddStudent" element={<AddStudent />} />
                  </Route>
                </Route>
              </Route>
            </Route>

            {/* Student Report */}
            <Route element={<ProtectedRoute />}>
              <Route
                element={
                  <RoleBasedRoute
                    allowedRoles={["admin", "teacher", "student"]}
                  />
                }
              >
                <Route
                  path="/dashboard/StudentReport"
                  element={<StudentReportLayout />}
                >
                  {/* Student opens their own report without an ID */}
                  <Route index element={<StudentReport />} />

                  {/* Admin/teacher can open a selected student's report */}
                  <Route
                    element={
                      <RoleBasedRoute allowedRoles={["admin", "teacher"]} />
                    }
                  >
                    <Route path=":id" element={<StudentReport />} />
                  </Route>
                </Route>
              </Route>
            </Route>

            {/* Access Denied */}
            <Route path="/access-denied" element={<AccessDenied />} />

            {/* Not Found */}
            <Route path="*" element={<NotFound />} />
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            pauseOnHover
            draggable
            theme="colored"
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
