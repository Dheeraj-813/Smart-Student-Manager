import { Outlet } from "react-router-dom";

function StudentReportLayout() {
  return (
    <main className="min-h-screen border border-black dark:border-white bg-[var(--color-background)] p-4 print:bg-white print:border-0 print:p-0">
      <div className="box-border mx-auto min-h-[1123px] w-full max-w-[794px] border border-black dark:border-white bg-[var(--color-surface)] text-[var(--color-primary-text)] p-8 shadow-lg print:bg-white print:text-gray-800 print:shadow-none print:border-black print:min-h-0 print:w-full print:max-w-none print:p-0">
        <Outlet />
      </div>
    </main>
  );
}

export default StudentReportLayout;
