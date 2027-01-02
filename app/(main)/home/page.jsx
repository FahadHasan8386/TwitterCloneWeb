import Feed from "@/components/tweet/Feed";

export const metadata = {
  title: "Home",
};

// Server Component shell. Tweets come from the API (useFeed hook inside <Feed />).
export default function HomePage() {
  return <Feed />;
}
