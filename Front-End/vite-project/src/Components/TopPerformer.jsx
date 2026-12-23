import { tableCardClasses } from "../Utils/cardStyles";

const TopPerformer = ({ students }) => {
  if (!Array.isArray(students) || students.length === 0) {
    return (
      <p className="text-center text-[var(--color-secondary-text)] py-10">
        No performers found.
      </p>
    );
  }

  const topPerformers = [...students]
    .sort((a, b) => Number(b.marks) - Number(a.marks))
    .slice(0, 5);

  return (
    <div>
      <div className={`${tableCardClasses} overflow-hidden`}>
        <h2 className="text-2xl font-semibold text-[var(--color-primary-text)] text-center mb-4">
          Top Performers
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[var(--color-primary-text)] text-center">
            <thead className="bg-[var(--color-background)]">
              <tr>
                <th
                  scope="col"
                  className="py-3 px-4 border-b border-[var(--color-border)] font-semibold"
                >
                  Rank
                </th>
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
              </tr>
            </thead>
            <tbody>
              {topPerformers.map((student, index) => (
                <tr
                  key={student._id}
                  className="hover:bg-[var(--color-background)] transition"
                >
                  <td className="py-3 px-4 border-b border-[var(--color-border)] text-xl">
                    {index === 0
                      ? "🥇"
                      : index === 1
                        ? "🥈"
                        : index === 2
                          ? "🥉"
                          : index + 1}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.name}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)]">
                    {student.course}
                  </td>
                  <td className="py-3 px-4 border-b border-[var(--color-border)] font-semibold">
                    {Number(student.marks).toFixed(2)}%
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

export default TopPerformer;
