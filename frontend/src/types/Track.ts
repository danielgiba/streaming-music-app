export interface Track {
  _id?: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  year?: number | null;
  duration?: number | null;
  audioFileId?: string; 

  //url?: string;
}
