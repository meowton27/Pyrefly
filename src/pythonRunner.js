const TIME_LIMIT = 5000;

let worker = null;
let ready = null;
let lastId = 0;

function stopWorker(){
    if(worker) worker.terminate();
    worker = null;
    ready = null;
}

// Starts loading Python (about 6 MB the first time, the browser keeps it after that).
export function preparePython(){
    if(ready) return ready;

    const current = new Worker(`${process.env.PUBLIC_URL}/pythonWorker.js`, { type: "module" });
    worker = current;
    ready = new Promise((resolve, reject) =>{
        current.addEventListener("message", ({ data }) =>{
            if(data.type === "ready") resolve();
            else if(data.type === "failed") reject(new Error(data.message));
        });
        current.addEventListener("error", () => reject(new Error("The Python worker stopped")));
    });
    // forget a failed start, so the next run tries again
    ready.catch(() =>{
        if(worker === current) stopWorker();
    });
    return ready;
}

// Runs code with the given text as its input.
// Resolves to { status: "ok" | "error" | "timeout", stdout, error }.
export async function runPython(code, input){
    await preparePython();
    const current = worker;
    const id = ++lastId;

    return new Promise((resolve) =>{
        const finish = (result) =>{
            clearTimeout(timer);
            current.removeEventListener("message", onMessage);
            current.removeEventListener("error", onCrash);
            resolve(result);
        };
        const restart = (result) =>{
            stopWorker();
            preparePython().catch(() => {});
            finish(result);
        };
        const onMessage = ({ data }) =>{
            if(data.type === "result" && data.id === id) finish(data);
        };
        const onCrash = () => restart({ status: "error", stdout: "", error: "Python stopped unexpectedly" });
        const timer = setTimeout(() => restart({ status: "timeout", stdout: "", error: "" }), TIME_LIMIT);

        current.addEventListener("message", onMessage);
        current.addEventListener("error", onCrash);
        current.postMessage({ id, code, input });
    });
}

// Spaces and empty lines at the end do not count as a wrong answer.
function trimEnds(text){
    return text.split("\n").map((line) => line.trimEnd()).join("\n").trimEnd();
}

// Runs the code against every test case and reports each one.
export async function judgePython(code, testcases, answers){
    const results = [];
    for(let i = 0; i < testcases.length; i++){
        const result = await runPython(code, testcases[i]);
        results.push({ ...result, passed: result.status === "ok" && trimEnds(result.stdout) === trimEnds(answers[i]) });
    }
    return { passed: results.every((result) => result.passed), results };
}
