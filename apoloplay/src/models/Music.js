export default class Music {
    constructor(title, artist, imageUrl, previewUrl, albumName, releaseDate, spotifyTrackUri) {
        this.title = title || "";
        this.artist = artist || "";
        this.imageUrl = imageUrl || "";
        this.previewUrl = previewUrl || "";
        this.albumName = albumName || "";
        this.releaseDate = releaseDate || "";
        this.spotifyTrackUri = spotifyTrackUri || "";
    }
}
