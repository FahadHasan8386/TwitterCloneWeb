import styles from "./Feed.module.css";

// "Something went wrong" + a button to try the same request again.
export default function FeedError({ message, onRetry }) {
  return (
    <div className={styles.errorBox} role="alert">
      <p>{message}</p>
      <button type="button" className={styles.feedBtn} onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
