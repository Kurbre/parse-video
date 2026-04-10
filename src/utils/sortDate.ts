export function sortDate(date: string) {
  const [startStr, endStr] = date.split("-");

  const [dayStart, monthStart, yearStart] = startStr.split("/");
  const [dayEnd, monthEnd, yearEnd] = endStr.split("/");

  const startDate = new Date(
    Date.UTC(parseInt(yearStart), parseInt(monthStart) - 1, parseInt(dayStart)),
  );
  const endDate = new Date(
    Date.UTC(
      parseInt(yearEnd),
      parseInt(monthEnd) - 1,
      parseInt(dayEnd),
      23,
      59,
      59,
    ),
  );

  return [startDate, endDate];
}
