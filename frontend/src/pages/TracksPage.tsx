import TrackList from "../components/TrackList";
import TrackForm from "../components/TrackForm";

export default function TracksPage() {
  return (
    <div>
      <TrackForm onAdded={() => window.location.reload()} />
      <TrackList />
    </div>
  );
}
