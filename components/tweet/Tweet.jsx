// One tweet card. Likes, retweets, replies and delete come in a later phase.
import UserAvatar from "@/components/user/UserAvatar";
import TweetTime from "./TweetTime";
import styles from "./Tweet.module.css";

export default function Tweet({ tweet }) {
  return (
    <article className={styles.tweet}>
      <UserAvatar user={tweet} />

      <div className={styles.tweetContent}>
        <p>
          <span className={styles.name}>{tweet.name}</span>{" "}
          <span className={styles.handle}>{tweet.handle} ·</span>{" "}
          <TweetTime createdAt={tweet.createdAt} className={styles.time} />
        </p>
        <p className={styles.tweetText}>{tweet.text}</p>
      </div>
    </article>
  );
}
