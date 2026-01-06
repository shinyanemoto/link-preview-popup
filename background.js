chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'OPEN_PREVIEW') {
        const width = 1000;
        const height = 800;

        // Calculate center position based on the screen info sent from content script
        // request.screen needs to contain { width, height, availLeft, availTop }

        let left = 100;
        let top = 100;

        if (request.screen) {
            left = Math.round(request.screen.availLeft + (request.screen.availWidth - width) / 2);
            top = Math.round(request.screen.availTop + (request.screen.availHeight - height) / 2);
        }

        const previewUrl = chrome.runtime.getURL("preview.html") + "?url=" + encodeURIComponent(request.url);

        chrome.windows.create({
            url: previewUrl,
            type: 'popup',
            width: width,
            height: height,
            left: left,
            top: top,
            focused: true
        });
    }
});
