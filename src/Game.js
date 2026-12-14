import React from "react";
import StageSelect from "./StageSelect";
import IDE from "./IDE";
import story from "./data/story.json"
import './Game.css';
import { preloadImages, useLoadedImage } from "./images";
import { prepareEditor } from "./CodeEditor";
import { preparePython } from "./pythonRunner";
import ConfirmQuit from "./ConfirmQuit";
import CHAPTERS from "./data/chapters";
import { text } from "./uiText";

const IMAGE_ACTIONS = ["bg", "lsprite", "rsprite"];
const BATTLE_IMAGES = ["IDETestimage.webp", "meowtonFix.webp"];

// A step only lists what changes, everything else stays as it was in the steps before it.
function getScene(chapter, idx){
    const scene = { bg: "", lsprite: "", rsprite: "", diname: ["", ""], ditext: ["", ""] };
    for(const step of story[chapter].slice(0, idx + 1)){
        step["action"].forEach((action, i) =>{
            if(action in scene) scene[action] = step["data"][i];
        });
    }
    // a line without a name is the narrator, not the last person who spoke
    const step = story[chapter][idx];
    scene.narration = Boolean(step) && step["action"].includes("ditext") && !step["action"].includes("diname");
    return scene;
}

function getImages(chapter){
    return story[chapter].flatMap((step) =>
        step["data"].filter((_, i) => IMAGE_ACTIONS.includes(step["action"][i]))
    );
}

function Game(props){
    const { setbgm, playsfx } = props;
    const [chapter, setChapter] = React.useState(0);
    const [idx, setIdx] = React.useState(0);
    const [quitting, setQuitting] = React.useState(false);

    const scene = getScene(chapter, idx);
    const background = useLoadedImage(scene.bg);
    const leftSprite = useLoadedImage(scene.lsprite);
    const rightSprite = useLoadedImage(scene.rsprite);

    // get everything the chapter needs while the player is reading
    React.useEffect(() =>{
        if(chapter === 0) return;
        preloadImages([...getImages(chapter), ...BATTLE_IMAGES]);
        prepareEditor();
        preparePython().catch(() => {}); // the battle screen reports it if this keeps failing
    }, [chapter]);

    React.useEffect(() =>{
        const step = story[chapter][idx];
        if(!step) return;
        step["action"].forEach((action, i) =>{
            if(action === "bgm") setbgm(step["data"][i]);
            else if(action === "sfx") playsfx(step["data"][i]);
        });
    }, [chapter, idx, setbgm, playsfx]);

    const endChapter = () =>{
        setQuitting(false);
        setChapter(0);
        setIdx(0);
        setbgm('perception.mp3');
    }

    const advance = () =>{
        if(story[chapter][idx + 1]["action"][0] === "end") endChapter();
        else setIdx(idx + 1);
    }

    const isBattle = chapter !== 0 && story[chapter][idx]["action"][0] === "battle";

    // Space, Enter or the right arrow turn the page, like in most visual novels
    const advanceRef = React.useRef(advance);
    advanceRef.current = advance;
    React.useEffect(() =>{
        if(chapter === 0 || isBattle || quitting) return;
        const onKey = (event) =>{
            if(![" ", "Enter", "ArrowRight"].includes(event.key) || event.repeat) return;
            if(event.target.closest("button, input, textarea")) return;
            event.preventDefault();
            advanceRef.current();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [chapter, isBattle, quitting]);

    if(chapter === 0) return (<StageSelect lang={props.lang} setChapter={setChapter} setRoot={props.setRoot}/>);

    const lang = props.lang;
    const info = CHAPTERS[chapter - 1];
    const title = `${text("chapter", lang)} ${info.number} · ${info.title}`;
    const progress = Math.round(100 * idx / (story[chapter].length - 1));
    const quitDialog = quitting && <ConfirmQuit lang={lang} onStay={() => setQuitting(false)} onQuit={endChapter}/>;

    if(isBattle){
        const battle = story[chapter][idx]["data"][0];
        return (<>
            <IDE key={battle} lang={lang} battle={battle} title={title} endBattle={advance} onQuit={() => setQuitting(true)}/>
            {quitDialog}
        </>);
    }

    const name = scene.narration ? "" : scene.diname[lang];
    return(
        <div className="Story" style={{ backgroundImage: background && `url(${background})` }}>
            <header className="StoryBar">
                <div className="Progress" aria-hidden="true"><span style={{ width: `${progress}%` }}></span></div>
                <button className="Btn Btn-ghost Btn-small" onClick={() => setQuitting(true)}>✕ {text("quit", lang)}</button>
                <span className="Eyebrow StoryBar-title">{title}</span>
            </header>

            <div className="Stage">
                {leftSprite && <img className="LeftSprite" src={leftSprite} alt=""></img>}
                {rightSprite && <img className="RightSprite" src={rightSprite} alt=""></img>}
            </div>

            <div className="Dialogue Panel" onClick={advance}>
                {name && <div className="NameTag">{name}</div>}
                <p key={idx} className={scene.narration ? "DialogueText Narration" : "DialogueText"}>{scene.ditext[lang]}</p>
                <div className="Dialogue-foot">
                    <span className="Kbd">Space</span>
                    <button className="Btn Btn-primary Btn-small NextButton" onClick={(e) =>{ e.stopPropagation(); advance(); }}>
                        {text("next", lang)} <span aria-hidden="true">▸</span>
                    </button>
                </div>
            </div>

            {quitDialog}
        </div>
    );
}

export default Game;
