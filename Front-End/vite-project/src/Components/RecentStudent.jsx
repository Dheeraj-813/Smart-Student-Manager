import { tableCardClasses } from "../Utils/cardStyles";

const RecentStudent = ({ students }) => {
  if (!Array.isArray(students) || students.length === 0) {
    return (
      <p className="text-center text-[var(--color-secondary-text)] py-10">
        No recent students found.
      </p>
    );
  }

  const recentStudents = [...students]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div>
      <div className={`${tableCardClasses} overflow-hidden`}>
        <h2 className="text-2xl font-semibold text-[var(--color-primary-text)] text-center mb-4">
          Recent Students
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[var(--color-primary-text)] text-center">
            <thead className="bg-[var(--color-background)]">
              <tr>
                <th
                  scope="col"
                  className="py-3 px-4 border-b border-[var(--color-border)] font-semibold"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 border-b border-[var(--color-border)] font-semibold"
                >
                  Course
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 border-b border-[var(--color-border)] font-semibold"
                >
                  Marks
                </th>
                <th
                  scope="col"
                  className="py-3 px-4 border-b border-[var(--color-border)] font-semibold"
                >
                  Joining Date
                </th>
              </tr>
            </thead>
            <tbody>
              {recentStudents.map((student) => (
                <tr
                  key={student._id}
                  className="hover:bg-[var(--color-background)] transition"
                >
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.name}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.course}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                    {Number(student.marks).toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {new Date(student.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RecentStudent;
