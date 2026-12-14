import React from "react";

const NO_IMAGE = "blank.png";
const loading = new Map();

export const imageUrl = (name) => require(`./assets/${name}`);

export function loadImage(name) {
    if (!name || name === NO_IMAGE) return Promise.resolve();
    if (!loading.has(name)) {
        const image = new Image();
        image.src = imageUrl(name);
        // a failed download is forgotten so it can be tried again later
        loading.set(name, image.decode().catch(() => loading.delete(name)));
    }
    return loading.get(name);
}

// Loads images in the order given, three at a time, so the next scenes arrive first.
export function preloadImages(names) {
    const queue = [...new Set(names)];
    const loadNext = async () => {
        while (queue.length > 0) await loadImage(queue.shift());
    };
    for (let lane = 0; lane < 3; lane++) loadNext();
}

// Returns the url of an image once it is ready. Until then it keeps the previous one,
// so a slow connection shows the old background instead of an empty screen.
export function useLoadedImage(name) {
    const [shown, setShown] = React.useState("");

    React.useEffect(() => {
        let wanted = true;
        loadImage(name).then(() => {
            if (wanted) setShown(name);
        });
        return () => { wanted = false; };
    }, [name]);

    return shown && shown !== NO_IMAGE ? imageUrl(shown) : "";
}
