import React from 'react';
import './Landing.css';
import { preloadImages } from './images';
import { text } from './uiText';

// The first page. Browsers only play music after a click, so the music starts on Start.
function Landing(props){
    React.useEffect(() => preloadImages(["MainMenu.webp"]), []);

    const ignite = () =>{
        props.setbgm("perception.mp3");
        props.setRoot(0);
    }
    return(
        <div className="Screen Landing">
            <div className="Landing-center">
                <h1 className="Logo Landing-logo">Pyre<span>fly</span></h1>
                <p className="Landing-tagline">{text("tagline", 0)}</p>
                <button className="Btn Btn-primary Landing-start" onClick={ignite}>{text("start", 0)} <span aria-hidden="true">▸</span></button>
                <small className="Landing-sound">♪ {text("soundOn", 0)}</small>
            </div>
        </div>
    );
}

export default Landing;
