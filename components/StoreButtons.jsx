import styles from "./StoreButtons.module.css";

// The mycredo app in the two stores, the same addresses as components/AppShowcase.jsx
export default function StoreButtons() {
  return (
    <div className={styles.stores}>
      <a href="https://play.google.com/store/apps/details?id=ge.qwerty.credo" target="_blank" rel="noreferrer" className={`${styles.store} ${styles.storePlay}`} aria-label="Get it on Google Play">
        <img src="/assets/expats/icons/google-play.svg" width={21} height={24} alt="" />
        <span className={styles.playContent}>
          <span className={styles.playEyebrow}>GET IT ON</span>
          <img className={styles.playWordmark} src="/assets/expats/icons/google-play-wordmark.svg" width={74} height={15} alt="" />
        </span>
      </a>
      <a href="https://apps.apple.com/app/mycredo-mobile-banking/id1535238816" target="_blank" rel="noreferrer" className={`${styles.store} ${styles.storeApple}`} aria-label="Download on the App Store">
        <img src="/assets/expats/icons/apple.svg" width={20} height={24} alt="" />
        <span className={styles.appleContent}>
          <span className={styles.appleEyebrow}>Download on the</span>
          <span className={styles.appleName}>App Store</span>
        </span>
      </a>
    </div>
  );
}
