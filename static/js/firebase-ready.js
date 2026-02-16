// Wait for Firebase to be ready
function waitForFirebase(callback, maxAttempts = 50) {
    let attempts = 0;
    
    const checkFirebase = setInterval(() => {
        attempts++;
        
        if (window.firebaseUtils && window.firebaseUtils.addContact) {
            clearInterval(checkFirebase);
            console.log("✅ Firebase ready!");
            callback();
        } else if (attempts >= maxAttempts) {
            clearInterval(checkFirebase);
            console.error("❌ Firebase failed to initialize after", maxAttempts, "attempts");
        }
    }, 100);
}

// Export for use in other scripts
window.waitForFirebase = waitForFirebase;
