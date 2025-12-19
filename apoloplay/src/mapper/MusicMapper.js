import Music from "../models/Music";

const nz = (s) => (s == null ? "" : s);

export default class MusicMapper {
    static fromSpotifySearch(dto) {
        const out = [];
        const items = dto?.tracks?.items || [];
        for (const it of items) {
            const title = nz(it?.name);
            const artist = nz(it?.artists?.[0]?.name);
            const imageUrl = nz(it?.album?.images?.[0]?.url);
            const albumName = nz(it?.album?.name);
            const releaseDate = nz(it?.album?.release_date);
            const previewUrl = nz(it?.preview_url);
            const uri = nz(it?.uri);

            out.push(new Music(title, artist, imageUrl, previewUrl, albumName, releaseDate, uri));
        }
        return out;
    }

    // ✅ NOVO: playlist tracks (dto.items[].track)
    static fromPlaylistTracks(dto) {
        const out = [];
        const items = dto?.items || [];
        for (const row of items) {
            const tr = row?.track;
            if (!tr) continue;

            const title = nz(tr?.name);
            const artist = nz(tr?.artists?.[0]?.name);
            const imageUrl = nz(tr?.album?.images?.[0]?.url);
            const albumName = nz(tr?.album?.name);
            const releaseDate = nz(tr?.album?.release_date);
            const previewUrl = nz(tr?.preview_url);
            const uri = nz(tr?.uri);

            out.push(new Music(title, artist, imageUrl, previewUrl, albumName, releaseDate, uri));
        }
        return out;
    }
}
