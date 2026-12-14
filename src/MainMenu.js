import React from 'react';
import './MainMenu.css';
import { preloadImages } from './images';
import { text } from './uiText';

function MainMenu(props){
    const lang = props.lang;

    React.useEffect(() =>{
        preloadImages(["MainMenuCropped1280x765.webp", "MC_Bedroom.webp", "CyberPunkSettings.webp"]);
    }, []);

    return(
        <div className="Screen MainMenu">
            <nav className="MenuPanel Panel">
                <h1 className="Logo MenuLogo">Pyre<span>fly</span></h1>
                <p className="MenuTagline">{text("tagline", lang)}</p>
                <button className="Btn Btn-primary MenuButton" onClick={() => props.setRoot(1)}>▶ {text("play", lang)}</button>
                <button className="Btn MenuButton" onClick={() => props.setRoot(2)}>⚙ {text("settings", lang)}</button>
            </nav>
        </div>
    )
}

export default MainMenu
