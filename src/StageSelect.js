import React from 'react';
import './StageSelect.css';
import story from './data/story.json';
import CHAPTERS from './data/chapters';
import { imageUrl, preloadImages } from './images';
import { text } from './uiText';

// the first background of every chapter
const OPENINGS = story.slice(1).map((steps) => steps[0]["data"][steps[0]["action"].indexOf("bg")]);
const BATTLES = story.slice(1).map((steps) => steps.filter((step) => step["action"][0] === "battle").length);

function StageSelect(props){
    const lang = props.lang;
    const { setRoot } = props;

    React.useEffect(() => preloadImages(OPENINGS), []);

    // Escape goes back to the main menu
    React.useEffect(() =>{
        const onKey = (event) =>{
            if(event.key === "Escape") setRoot(0);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [setRoot]);

    return(
        <div className="Screen Screen-scroll Chapters">
            <header className="TopBar">
                <button className="Btn Btn-ghost" onClick={() => setRoot(0)}>‹ {text("back", lang)}</button>
            </header>
            <h1 className="PageTitle Chapters-title">{text("chooseChapter", lang)}</h1>

            <div className="ChapterGrid">
                {CHAPTERS.map((chapter, i) =>
                    <button key={chapter.number} className="ChapterCard" onClick={() => props.setChapter(i + 1)}>
                        <img src={imageUrl(chapter.image)} alt=""></img>
                        <span className="ChapterCard-text">
                            <span className="Eyebrow">{text("chapter", lang)} {chapter.number}</span>
                            <strong>{chapter.title}</strong>
                            <small>{BATTLES[i]} {text(BATTLES[i] === 1 ? "oneBattle" : "battles", lang)}</small>
                        </span>
                    </button>
                )}
            </div>
        </div>
    )
}

export default StageSelect;
