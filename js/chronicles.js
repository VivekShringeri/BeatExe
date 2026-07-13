import { dataClient } from './dataClient.js';

document.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();
    
    // Fetch all stories from your JSON
    const stories = await dataClient.fetchCollection('stories');
    const container = document.getElementById('chronicles-grid');
    
    if (!container) return;
    
    // Clear the loading skeletons
    container.innerHTML = '';
    
    // Build a card for each pipeline
    stories.forEach(story => {
        const card = document.createElement('a');
        card.href = `story.html?id=${story.slug}`;
        card.className = 'story-card block border border-secondary rounded-lg overflow-hidden transition-all hover:border-primary';
        
        card.innerHTML = `
            <div class="h-48 w-full bg-base overflow-hidden">
                <img src="${story.coverImage}" alt="${story.title}" class="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity">
            </div>
            <div class="p-6 bg-surface">
                <span class="text-xs text-secondary uppercase-spaced block mb-2">${story.date}</span>
                <h3 class="font-serif text-xl mb-1">${story.title}</h3>
                <p class="text-sm text-secondary">${story.subtitle}</p>
            </div>
        `;
        container.appendChild(card);
    });
});