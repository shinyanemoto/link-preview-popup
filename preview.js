document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const targetUrl = params.get('url');
    const titleEl = document.getElementById('title');
    const iframe = document.getElementById('content-frame');

    if (targetUrl) {
        titleEl.textContent = targetUrl;
        iframe.src = targetUrl;
    } else {
        titleEl.textContent = "No URL provided";
    }

    document.getElementById('btn-open').addEventListener('click', () => {
        if (targetUrl) window.open(targetUrl, '_blank');
    });

    document.getElementById('btn-close').addEventListener('click', () => {
        window.close();
    });

    // --- Window Dragging Logic (using chrome.windows API) ---
    const header = document.getElementById('header');
    let isDragging = false;
    let startScreenX, startScreenY;
    let currentWindowId = null;

    // Get the current window ID
    chrome.windows.getCurrent((win) => {
        currentWindowId = win.id;
    });

    header.addEventListener('pointerdown', (e) => {
        // Only drag with left mouse button
        if (e.button !== 0) return;
        // Ignore clicks on buttons
        if (e.target.closest('.btn')) return;

        isDragging = true;
        startScreenX = e.screenX;
        startScreenY = e.screenY;

        header.setPointerCapture(e.pointerId);
    });

    header.addEventListener('pointermove', (e) => {
        if (!isDragging || currentWindowId === null) return;

        // Calculate delta
        const dx = e.screenX - startScreenX;
        const dy = e.screenY - startScreenY;

        if (dx !== 0 || dy !== 0) {
            // Prepare new coordinates (we need current position to add delta, 
            // but since we are tracking screen movement, we can just ask chrome to move BY delta? 
            // No, update takes absolute bounds. We have to be careful.
            // Actually, getting window bounds continuously is slow. 
            // Better strategy: we know where we STARTED (startScreenX), 
            // and we know where we ARE (e.screenX). 
            // We need the window's ORIGINAL position at start of drag to apply delta.
            // Let's get window position on down.
        }
    });

    // Re-implementing with window position capture on down for smoothness
    let initialWindowLeft, initialWindowTop;

    header.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.target.closest('.btn')) return;

        chrome.windows.get(currentWindowId, (win) => {
            isDragging = true;
            startScreenX = e.screenX;
            startScreenY = e.screenY;
            initialWindowLeft = win.left;
            initialWindowTop = win.top;
            header.setPointerCapture(e.pointerId);
        });
    });

    header.addEventListener('pointermove', (e) => {
        if (!isDragging || currentWindowId === null) return;

        const dx = e.screenX - startScreenX;
        const dy = e.screenY - startScreenY;

        // Update window position
        chrome.windows.update(currentWindowId, {
            left: initialWindowLeft + dx,
            top: initialWindowTop + dy
        });
    });

    header.addEventListener('pointerup', (e) => {
        isDragging = false;
        header.releasePointerCapture(e.pointerId);
    });
});
