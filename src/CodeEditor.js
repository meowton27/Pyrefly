import React from "react";
import Editor, { loader } from "@monaco-editor/react";

// Monaco does not support phones and tablets, they get a plain text box instead.
export const needsSimpleEditor = () => window.matchMedia("(pointer: coarse), (max-width: 640px)").matches;

export function prepareEditor(){
    if(!needsSimpleEditor()) loader.init().catch(() => {});
}

const defineTheme = (monaco) =>{
    monaco.editor.defineTheme("pyrefly", {
        base: "vs-dark",
        inherit: true,
        rules: [
            { token: "comment", foreground: "8a80b0", fontStyle: "italic" },
            { token: "keyword", foreground: "c792ff" },
            { token: "string", foreground: "7ef0c0" },
            { token: "number", foreground: "ffc46b" }
        ],
        colors: {
            "editor.background": "#120c22",
            "editor.lineHighlightBackground": "#1d1436",
            "editorLineNumber.foreground": "#5d547e",
            "editorLineNumber.activeForeground": "#b46cff",
            "editorCursor.foreground": "#36e2ff",
            "editor.selectionBackground": "#4a2d7a"
        }
    });
};

// Phone keyboards like to type curly quotes, which Python does not understand.
const straightQuotes = (code) => code.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

// Characters that are slow to find on a phone keyboard
const SYMBOLS = ["⇥", "(", ")", ":", "'", "\"", "[", "]", "=", "+", "#"];

function SimpleEditor({ value, onChange, onRun }){
    const box = React.useRef(null);

    const insert = (code) =>{
        const { selectionStart, selectionEnd } = box.current;
        box.current.setRangeText(code, selectionStart, selectionEnd, "end");
        onChange(box.current.value);
    }

    const handleChange = (event) =>{
        const { target } = event;
        const fixed = straightQuotes(target.value);
        if(fixed !== target.value){
            const cursor = target.selectionStart;
            target.value = fixed;
            target.setSelectionRange(cursor, cursor);
        }
        onChange(fixed);
    }

    const handleKeyDown = (event) =>{
        if(event.key !== "Enter" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        if(event.ctrlKey || event.metaKey) return onRun();
        // keep the indentation of the line above, and indent one more step after a colon
        const line = box.current.value.slice(0, box.current.selectionStart).split("\n").pop();
        const indent = line.match(/^\s*/)[0];
        insert("\n" + indent + (line.trimEnd().endsWith(":") ? "    " : ""));
    }

    return(
        <div className="SimpleEditor">
            <textarea
                ref={box}
                aria-label="Python code"
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                wrap="off"
            ></textarea>
            <div className="SymbolBar">
                {SYMBOLS.map((symbol) =>
                    <button
                        key={symbol}
                        aria-label={symbol === "⇥" ? "indent" : symbol}
                        // keep the keyboard open: do not take the focus from the text box
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => insert(symbol === "⇥" ? "    " : symbol)}
                    >{symbol}</button>
                )}
            </div>
        </div>
    );
}

function CodeEditor({ value, onChange, onRun }){
    const [simple] = React.useState(needsSimpleEditor);
    const runRef = React.useRef(onRun);
    runRef.current = onRun;

    if(simple) return <SimpleEditor value={value} onChange={onChange} onRun={() => runRef.current()}/>;
    return(
        <Editor
            height="100%"
            width="100%"
            language="python"
            theme="pyrefly"
            value={value}
            beforeMount={defineTheme}
            onMount={(editor, monaco) =>{
                editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current());
            }}
            onChange={(code) => onChange(code ?? "")}
            loading={<span className="EditorLoading">Loading editor...</span>}
            options={{
                automaticLayout: true,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                fontFamily: "Consolas, Menlo, 'Roboto Mono', monospace",
                fontSize: 15,
                lineHeight: 22,
                padding: { top: 12 },
                renderLineHighlight: "all"
            }}
        />
    );
}

export default CodeEditor;
