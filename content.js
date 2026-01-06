(function () {
    if (window.hasLinkPreviewerLocal) return;
    window.hasLinkPreviewerLocal = true;

    let longPressTimer;
    const LONG_PRESS_DURATION = 600; // milliseconds
    let isLongPress = false;
    let startX, startY;
    const MOVE_THRESHOLD = 5;

    document.addEventListener('mousedown', (e) => {
        // Only capture left click
        if (e.button !== 0) return;

        const link = e.target.closest('a');
        if (!link || !link.href) return;

        startX = e.clientX;
        startY = e.clientY;
        isLongPress = false;

        longPressTimer = setTimeout(() => {
            isLongPress = true;
            // Provide haptic feedback if available
            if (navigator.vibrate) navigator.vibrate(50);

            const screenInfo = {
                width: window.screen.width,
                height: window.screen.height,
                availWidth: window.screen.availWidth,
                availHeight: window.screen.availHeight,
                availLeft: window.screen.availLeft || 0,
                availTop: window.screen.availTop || 0
            };

            chrome.runtime.sendMessage({
                type: 'OPEN_PREVIEW',
                url: link.href,
                screen: screenInfo
            });

        }, LONG_PRESS_DURATION);

    }, true);

    document.addEventListener('mousemove', (e) => {
        if (longPressTimer) {
            const diffX = Math.abs(e.clientX - startX);
            const diffY = Math.abs(e.clientY - startY);
            if (diffX > MOVE_THRESHOLD || diffY > MOVE_THRESHOLD) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        }
    }, true);

    document.addEventListener('mouseup', (e) => {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            longPressTimer = null;
        }
    }, true);

    document.addEventListener('click', (e) => {
        if (isLongPress) {
            // Prevent the original link click only if we successfully triggered the long press
            e.preventDefault();
            e.stopImmediatePropagation();
            e.stopPropagation();
            isLongPress = false;
        }
    }, true);

    document.addEventListener('contextmenu', (e) => {
        if (isLongPress) {
            e.preventDefault();
        }
    }, true);

})();
