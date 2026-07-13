// js/view.js
import { dataClient } from './dataClient.js';
import { ledger } from './ledger.js';

document.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();

    // 1. Read the URL parameters (e.g., ?type=artist&id=seedhe-maut)
    const urlParams = new URLSearchParams(window.location.search);
    const entityType = urlParams.get('type');
    const entitySlug = urlParams.get('id');

    if (!entityType || !entitySlug) {
        document.getElementById('view-title').textContent = "Record Not Found.";
        return;
    }

    // 2. Fetch the correct data based on the type
    let entityData = null;
    let relatedData = [];
    let relatedType = '';

    if (entityType === 'artist') {
        const artists = await dataClient.fetchCollection('artists');
        entityData = artists.find(a => a.slug === entitySlug);
        
        // Find their albums
        const allAlbums = await dataClient.fetchCollection('albums');
        relatedData = allAlbums.filter(album => album.artistId === entityData.id);
        relatedType = 'Albums';
    } 
    else if (entityType === 'genre') {
        const genres = await dataClient.fetchCollection('genres');
        entityData = genres.find(g => g.slug === entitySlug);
        
        // Find artists in this genre
        const allArtists = await dataClient.fetchCollection('artists');
        relatedData = allArtists.filter(artist => artist.genreIds.includes(entityData.id));
        relatedType = 'Key Artists';
    }

    if (!entityData) {
        document.getElementById('view-title').textContent = "Entity missing from Archive.";
        return;
    }

    // 3. Inject Data into the DOM
    document.getElementById('view-type').textContent = `Documented ${entityType}`;
    document.getElementById('view-title').textContent = entityData.name || entityData.title;
    document.getElementById('view-description').textContent = entityData.bio || entityData.description;

    // Badges (Location for artist, Era for genre)
    const badgesContainer = document.getElementById('view-badges');
    badgesContainer.innerHTML = ''; // Clear skeletons
    if (entityData.location) badgesContainer.innerHTML += `<span class="badge">${entityData.location}</span>`;
    if (entityData.eraId) badgesContainer.innerHTML += `<span class="badge badge-outline">${entityData.eraId}</span>`;

    // 4. Render Related Grid (e.g., Albums by this Artist)
    document.getElementById('related-title').textContent = relatedType;
    const relatedGrid = document.getElementById('related-grid');
    relatedGrid.innerHTML = ''; 

    if (relatedData.length === 0) {
        relatedGrid.innerHTML = `<p class="text-secondary">No ${relatedType.toLowerCase()} documented yet.</p>`;
    } else {
        relatedData.forEach(item => {
            const cardHTML = `
                <div class="col-span-6 bento-box border-all p-6 bg-surface cursor-pointer" onclick="window.location.href='view.html?type=${relatedType.toLowerCase().replace('key ', '')}&id=${item.slug}'">
                    <h4 class="h3 font-serif mb-2">${item.title || item.name}</h4>
                    <span class="text-sm text-secondary flex-between">
                        ${item.releaseYear || item.location || 'View Record'}
                        <i data-lucide="arrow-up-right" class="icon-sm"></i>
                    </span>
                </div>
            `;
            relatedGrid.insertAdjacentHTML('beforeend', cardHTML);
        });
    }

    // Re-run icons for newly injected HTML
    lucide.createIcons();

    // 5. Handle Ledger Saves
    const saveBtn = document.getElementById('save-note-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const inputField = document.getElementById('ledger-input');
            const text = inputField.value.trim();

            if (text === '') return; // Don't save empty notes

            // Save it using our service
            ledger.saveNote(entitySlug, entityData.name || entityData.title, text);

            // Clear the box and show success message
            inputField.value = '';
            const status = document.getElementById('save-status');
            status.style.opacity = '1';
            setTimeout(() => { status.style.opacity = '0'; }, 3000); // Hide after 3 seconds
        });
    }
    
});