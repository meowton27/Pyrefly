import React from "react";
import CodeEditor from "./CodeEditor";
import battledata from "./data/battledata.json";
import { preparePython, runPython, judgePython } from "./pythonRunner";
import { text } from "./uiText";
import "./IDE.css";
import meowton from "./assets/meowtonFix.webp";

function Output({ value, lang }){
    return value ? <pre>{value}</pre> : <pre className="Muted">{text("noOutput", lang)}</pre>;
}

// What the console shows after Run: the program output and any error
function RunResult({ result, lang }){
    return(
        <>
            {result.status === "error" && <pre className="ErrorText">{result.error}</pre>}
            {result.status === "timeout" && <pre className="ErrorText">{text("tooSlow", lang)}</pre>}
            {(result.stdout || result.status === "ok") && <Output value={result.stdout} lang={lang}/>}
        </>
    );
}

// What the console shows after Submit: one row per test case, details for the failed ones
function JudgeResult({ judged, testcase, expectout, lang }){
    return(
        <ol className="Tests">
            {judged.results.map((result, i) =>
                <li key={i} className={result.passed ? "Test Test-passed" : "Test Test-failed"}>
                    <div className="Test-head">
                        <span className="Test-mark" aria-hidden="true">{result.passed ? "✓" : "✗"}</span>
                        {text("test", lang)} {i + 1} {text(result.passed ? "passed" : "failed", lang)}
                        {result.status === "timeout" && <span className="Muted"> · {text("tooSlow", lang)}</span>}
                    </div>
                    {!result.passed && <div className="Test-body">
                        <div><h4>{text("input", lang)}</h4><pre>{testcase[i] || text("noInput", lang)}</pre></div>
                        <div><h4>{text("expected", lang)}</h4><pre>{expectout[i]}</pre></div>
                        <div><h4>{text("yourOutput", lang)}</h4><Output value={result.stdout} lang={lang}/></div>
                        {result.status === "error" && <pre className="ErrorText Test-error">{result.error}</pre>}
                    </div>}
                </li>
            )}
        </ol>
    );
}

function IDE(props){
    const lang = props.lang;
    const battle = battledata[props.battle];
    const question = battle["question"][lang];
    const hint = battle["hint"][lang];
    const testcase = battle["testcase"];
    const expectout = battle["expectout"];

    const [code, setCode] = React.useState("# write your code here\n");
    const [input, setInput] = React.useState(testcase[0]);
    const [busy, setBusy] = React.useState(false);
    const [view, setView] = React.useState(null);
    const [says, setSays] = React.useState(text("sayStart", lang));
    const [won, setWon] = React.useState(false);
    const consoleBox = React.useRef(null);

    // on a phone the console can be below the edge of the screen: bring each new result into view
    React.useEffect(() =>{
        if(view) consoleBox.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, [view]);

    const work = async (job) =>{
        if(busy) return;
        setBusy(true);
        setView({ kind: "busy", label: "loadingPython" });
        // only mention the download when Python is not ready yet
        const slow = setTimeout(() => setSays(text("sayLoading", lang)), 400);
        try{
            await preparePython();
            clearTimeout(slow);
            setView({ kind: "busy", label: "running" });
            await job();
        }catch(err){
            console.error(err);
            clearTimeout(slow);
            setView(null);
            setSays(text("sayNoPython", lang));
        }
        setBusy(false);
    }

    const handleRun = () => work(async () =>{
        const result = await runPython(code, input);
        setView({ kind: "run", result });
        setSays(text(result.status === "ok" ? "sayRanOk" : result.status === "error" ? "sayRanError" : "sayTimeout", lang));
    });

    const handleSubmit = () => work(async () =>{
        const judged = await judgePython(code, testcase, expectout);
        setView({ kind: "judge", judged });
        if(judged.passed) setWon(true);
        const timedOut = judged.results.some((result) => result.status === "timeout");
        setSays(text(judged.passed ? "sayWon" : timedOut ? "sayTimeout" : "sayFailed", lang));
    });

    let status = null;
    if(view && view.kind === "busy") status = <span className="Chip">{text(view.label, lang)}</span>;
    if(view && view.kind === "run") status = <span className={`Chip Chip-${view.result.status}`}>{text(view.result.status, lang)}</span>;
    if(view && view.kind === "judge"){
        const passedCount = view.judged.results.filter((result) => result.passed).length;
        status = <span className={view.judged.passed ? "Chip Chip-ok" : "Chip Chip-error"}>{passedCount}/{testcase.length} {text("testsPassed", lang)}</span>;
    }

    return(
        <div className="Battle">
            <header className="BattleBar">
                <button className="Btn Btn-ghost Btn-small" onClick={props.onQuit}>✕ {text("quit", lang)}</button>
                <span className="Eyebrow BattleBar-title">{props.title}</span>
                <button className="Btn Btn-ghost Btn-small" onClick={props.endBattle}>{text("skip", lang)} <span aria-hidden="true">»</span></button>
            </header>

            <section className="Brief Panel">
                <span className="Eyebrow">{text("battle", lang)}</span>
                <h1 className="Brief-question">{question}</h1>
                <div className="Example">
                    <div><h4>{text("input", lang)}</h4><pre>{testcase[0] || text("noInput", lang)}</pre></div>
                    <div><h4>{text("expected", lang)}</h4><pre>{expectout[0]}</pre></div>
                </div>
            </section>

            <section className="Coach">
                <img className="Coach-cat" src={meowton} alt="Meowton"></img>
                <div className="Coach-bubble Panel" aria-live="polite">
                    <p>{says}</p>
                    <button className="Btn Btn-small HintButton" onClick={() => setSays(hint)}>💡 {text("hint", lang)}</button>
                </div>
            </section>

            <section className={won ? "Workbench Panel Workbench-won" : "Workbench Panel"}>
                <div className="Workbench-bar">
                    <span className="FileTab">main.py</span>
                    <span className="Kbd">Ctrl + Enter</span>
                    <div className="Actions">
                        <button className="Btn" onClick={handleRun} disabled={busy}>▶ {text("run", lang)}</button>
                        {won
                            ? <button className="Btn Btn-go" onClick={props.endBattle}>{text("continue", lang)} <span aria-hidden="true">▸</span></button>
                            : <button className="Btn Btn-primary" onClick={handleSubmit} disabled={busy}>✓ {text("submit", lang)}</button>}
                    </div>
                </div>

                <div className="Workbench-editor">
                    <CodeEditor value={code} onChange={setCode} onRun={handleRun}/>
                </div>

                <div className="Workbench-bottom">
                    <label className="InputBox">
                        <span className="PaneTitle">{text("input", lang)}</span>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            title={text("inputHelp", lang)}
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                        ></textarea>
                        <small className="Muted">{text("inputHelp", lang)}</small>
                    </label>

                    <div className="Console" ref={consoleBox}>
                        <div className="Console-head"><span className="PaneTitle">{text("console", lang)}</span>{status}</div>
                        <div className="Console-body" aria-live="polite">
                            {!view && <p className="Muted">{text("consoleEmpty", lang)}</p>}
                            {view && view.kind === "busy" && <p className="Muted">{text(view.label, lang)}</p>}
                            {view && view.kind === "run" && <RunResult result={view.result} lang={lang}/>}
                            {view && view.kind === "judge" && <JudgeResult judged={view.judged} testcase={testcase} expectout={expectout} lang={lang}/>}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default IDE;
