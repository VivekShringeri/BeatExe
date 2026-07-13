// js/story.js
import { dataClient } from './dataClient.js';

document.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();

    const urlParams = new URLSearchParams(window.location.search);
    const storySlug = urlParams.get('id');

    if (!storySlug) {
        document.getElementById('story-title').textContent = "Chronicle Not Found.";
        return;
    }

    // Fetch the stories from the database
    const stories = await dataClient.fetchCollection('stories');
    const storyData = stories.find(s => s.slug === storySlug);

    if (!storyData) {
        document.getElementById('story-title').textContent = "Chronicle missing from Archive.";
        return;
    }

   // Inject the data into the HTML
    document.getElementById('story-title').textContent = storyData.title;
    document.getElementById('story-subtitle').textContent = storyData.subtitle;
    document.getElementById('story-author').textContent = `BY ${storyData.author.toUpperCase()}`;
    
    // Fallback to date if readTime isn't present to prevent crashing
    const timeDisplay = storyData.readTime || storyData.date || "NO DATE";
    document.getElementById('story-time').textContent = timeDisplay.toUpperCase();
    
    // Inject the actual HTML map!
    document.getElementById('story-body').innerHTML = storyData.content;
});