import { EmptyDoodle } from './Doodles';

type EmptyStateProps = {
  filtered?: boolean;
  onClear?: () => void;
};

/** Friendly "nothing here" page: filtered results or an album with no snaps at all. */
export function EmptyState({ filtered = false, onClear }: EmptyStateProps) {
  return (
    <div className="empty-state on-paper">
      <EmptyDoodle />
      <h3 className="empty-title hand">
        {filtered ? 'No DreamSnaps match' : 'Your album is waiting for magic'}
      </h3>
      <p>
        {filtered
          ? 'Try changing your search or filters.'
          : 'DreamSnaps you add to the repository will appear here.'}
      </p>
      {filtered && onClear && (
        <button className="sticker-btn" onClick={onClear} type="button">
          Clear filters
        </button>
      )}
      {!filtered && <p className="empty-hint">Your images stay yours — add them through Git.</p>}
    </div>
  );
}
