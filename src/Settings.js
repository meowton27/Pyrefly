import React from 'react';
import './Settings.css';
import { text } from './uiText';

function Volume({ label, value, onChange, onTest, lang }){
    return(
        <div className="SettingRow">
            <span className="SettingLabel">{label}</span>
            <div className="VolumeControl">
                <input
                    type="range"
                    aria-label={label}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    min={0.0}
                    max={1.0}
                    step={0.05}
                    style={{ "--fill": `${value * 100}%` }}
                ></input>
                <span className="VolumeValue">{Math.round(value * 100)}%</span>
                <button className="Btn Btn-small" onClick={onTest}>♪ {text("test", lang)}</button>
            </div>
        </div>
    );
}

function Settings(props){
    const lang = props.lang;
    const { setRoot } = props;
    const [bgmSlide, setBgmSlide] = React.useState(props.bgmvol);
    const [sfxSlide, setSfxSlide] = React.useState(props.sfxvol);
    const handleBgmSlide = (value) =>{
        props.setbgmvol(value);
        setBgmSlide(value);
    }
    const handleSfxSlide = (value) =>{
        props.setsfxvol(value);
        setSfxSlide(value);
    }

    // Escape goes back to the main menu
    React.useEffect(() =>{
        const onKey = (event) =>{
            if(event.key === "Escape") setRoot(0);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [setRoot]);

    const languages = [["English", 0], ["Bahasa Indonesia", 1]];
    return(
        <div className="Screen Screen-scroll SettingsPage">
            <header className="TopBar">
                <button className="Btn Btn-ghost" onClick={() => setRoot(0)}>‹ {text("back", lang)}</button>
            </header>

            <section className="SettingsPanel Panel">
                <h1 className="PageTitle">{text("settings", lang)}</h1>

                <div className="SettingRow">
                    <span className="SettingLabel">{text("language", lang)}</span>
                    <div className="Segmented" role="group" aria-label={text("language", lang)}>
                        {languages.map(([name, value]) =>
                            <button
                                key={value}
                                className={lang === value ? "Segment Segment-on" : "Segment"}
                                aria-pressed={lang === value}
                                onClick={() => { if(lang !== value) props.toggleLanguage(); }}
                            >{name}</button>
                        )}
                    </div>
                </div>

                <Volume label={text("music", lang)} value={bgmSlide} onChange={handleBgmSlide} onTest={() => props.setbgm("perception.mp3")} lang={lang}/>
                <Volume label={text("effects", lang)} value={sfxSlide} onChange={handleSfxSlide} onTest={() => props.playsfx("friend-request-14878.mp3")} lang={lang}/>
            </section>
        </div>
    )

}

export default Settings;
