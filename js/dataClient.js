// js/dataClient.js

export class BeatExeData {
    constructor() {
        this.cache = {}; 
    }

    // Generic fetcher with caching
    async fetchCollection(collectionName) {
        if (this.cache[collectionName]) {
            return this.cache[collectionName];
        }
        try {
            const response = await fetch(`/data/${collectionName}.json`);
            if (!response.ok) throw new Error(`Failed to load ${collectionName}`);
            const data = await response.json();
            this.cache[collectionName] = data;
            return data;
        } catch (error) {
            console.error(error);
            return [];
        }
    }

    // Gets a specific album and attaches its parent Artist and Genre data
    async getHydratedAlbum(albumSlug) {
        const albums = await this.fetchCollection('albums');
        const album = albums.find(a => a.slug === albumSlug);
        
        if (!album) return null;

        const [artists, genres] = await Promise.all([
            this.fetchCollection('artists'),
            this.fetchCollection('genres')
        ]);

        return {
            ...album,
            artist: artists.find(a => a.id === album.artistId),
            genres: genres.filter(g => album.genreIds.includes(g.id))
        };
    }

    // Fetches recent items for the "Resume Research" section
    async getRecentEntities() {
        // In v1, we'll simulate fetching a mix of data types
        const [genres, artists, albums] = await Promise.all([
            this.fetchCollection('genres'),
            this.fetchCollection('artists'),
            this.fetchCollection('albums')
        ]);

        return [
            { type: 'Genre', data: genres[0] },
            { type: 'Artist', data: artists[0] },
            { type: 'Album', data: albums[1] } // Using index 1 to grab Illmatic as an example
        ];
    }
}

export const dataClient = new BeatExeData();