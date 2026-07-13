// js/chronicles-view.js
import { dataClient } from './dataClient.js';

document.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();
    
    const grid = document.getElementById('chronicles-grid');
    
    try {
        const stories = await dataClient.fetchCollection('stories');
        
        if (!stories || stories.length === 0) {
            grid.innerHTML = `<p class="text-secondary col-span-12">No chronicles have been published yet.</p>`;
            return;
        }

        stories.forEach(story => {
            const cardHTML = `
                <div class="col-span-12 md-col-span-6 bento-box border-all p-8 bg-surface cursor-pointer" onclick="window.location.href='story.html?id=${story.slug}'">
                    <span class="text-sm text-secondary uppercase-spaced mb-4 block">${story.readTime}</span>
                    <h3 class="display-title font-serif mb-4" style="font-size: 2rem;">${story.title}</h3>
                    <p class="text-secondary mb-6 line-clamp-3">${story.subtitle}</p>
                    <span class="text-sm text-primary flex-between border-t pt-4">
                        By ${story.author}
                        <i data-lucide="arrow-right" class="icon-sm"></i>
                    </span>
                </div>
            `;
            grid.insertAdjacentHTML('beforeend', cardHTML);
        });

        lucide.createIcons();

    } catch (error) {
        grid.innerHTML = `<p class="text-secondary col-span-12">Error loading the chronicles archive.</p>`;
    }
});