import React from "react";
import { text } from "./uiText";

// Asks before leaving a chapter, because the chapter starts over next time.
function ConfirmQuit({ lang, onStay, onQuit }){
    const stay = React.useRef(null);

    React.useEffect(() =>{
        stay.current.focus();
        const onKey = (event) =>{
            if(event.key === "Escape") onStay();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onStay]);

    return(
        <div className="Modal" onClick={onStay}>
            <div className="Modal-box Panel" role="dialog" aria-modal="true" aria-labelledby="quit-title" onClick={(e) => e.stopPropagation()}>
                <h2 id="quit-title">{text("quitTitle", lang)}</h2>
                <p>{text("quitBody", lang)}</p>
                <div className="Modal-actions">
                    <button ref={stay} className="Btn" onClick={onStay}>{text("keepPlaying", lang)}</button>
                    <button className="Btn Btn-primary" onClick={onQuit}>{text("quit", lang)}</button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmQuit;
