// components/matching-exercise/ExerciseBoardSubheader/ExerciseBoardSubheader.tsx
// The subheader of the matching exercise page.
import styles from './ExerciseBoardSubheader.module.css';

/*
handleCheckWork: Shows the score and triggers a change in the sidebar.
handleReset: Clears every wire the user has drawn.
*/
interface ExerciseBoardSubheaderProps {
    isVerified: boolean;
    handleCheckWork?(): void;
    handleReset?(): void;
}

export default function ExerciseBoardSubheader({ isVerified, handleCheckWork, handleReset } : ExerciseBoardSubheaderProps){
    return (
    <div className={styles['subheader--container']}>
        <div className={styles['subheader--text']}>
            <p className="text-eyebrow">Exercise · Test Yourself</p>
            <h1 className="text-h2">Match each component to its description.</h1>
        </div>
        <div className={styles['subheader--instructions']}>
            <p className="text-body">Drag a wire from each component to the description you think belongs to it.</p>
            { !isVerified && <div className={styles['check-work-reset--container']}>
                <button className={`btn btn--primary btn--sm ${styles['btn--check-work']}`} type="button" onClick={handleCheckWork}>Check my work</button>
                <button className={`btn btn--secondary btn--sm ${styles['btn--reset']}`} type="button" onClick={handleReset}>Reset</button>
            </div> }
        </div>
    </div>
)}
