import { formatRanges, type WeeklyHours } from "@/domain/opening-hours";

export function HoursTable({ weekly }: { weekly: WeeklyHours }) {
  return (
    <div>
      <table className="w-full max-w-md overflow-hidden rounded-lg border border-line bg-surface text-sm">
        <tbody>
          {weekly.days.map((d) => (
            <tr key={d.day} className="border-b border-line last:border-0">
              <th scope="row" className="px-4 py-2 text-left font-medium">
                {d.day}
              </th>
              <td className="px-4 py-2">{formatRanges(d.ranges)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-faint">
        Opening hours © OpenStreetMap contributors (ODbL). They may be out of date or differ on bank holidays: please check with
        the pharmacy.
      </p>
    </div>
  );
}
