// "now", "5m", "3h", "2d", then a date. Hover shows the full date and time.
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

function formatAge(date) {
  const age = Date.now() - date.getTime();
  if (age < MINUTE) return "now";
  if (age < HOUR) return `${Math.floor(age / MINUTE)}m`;
  if (age < DAY) return `${Math.floor(age / HOUR)}h`;
  if (age < 7 * DAY) return `${Math.floor(age / DAY)}d`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function TweetTime({ createdAt, className }) {
  const date = new Date(createdAt);
  return (
    <time dateTime={createdAt} title={date.toLocaleString("en-US")} className={className}>
      {formatAge(date)}
    </time>
  );
}
