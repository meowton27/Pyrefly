// Runs the player's Python code in a background thread, so an endless loop cannot freeze the game.
// Pyodide is CPython compiled to WebAssembly: https://pyodide.org
const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";

const RUNNER = `
import io, linecache, sys, traceback

class Output(io.StringIO):
    LIMIT = 5000

    def write(self, text):
        if self.tell() + len(text) > self.LIMIT:
            raise RuntimeError("Your program prints too much. Is there an endless loop?")
        return super().write(text)

def run_player_code(code, text_input):
    output, error, status = Output(), "", "ok"
    old = sys.stdin, sys.stdout, sys.stderr
    sys.stdin, sys.stdout, sys.stderr = io.StringIO(text_input), output, output
    linecache.cache["main.py"] = (len(code), None, code.splitlines(True), "main.py")
    try:
        exec(compile(code, "main.py", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except BaseException as problem:
        status = "error"
        report = traceback.TracebackException.from_exception(problem)
        # only show lines from the player's code, not from this runner
        report.stack = traceback.StackSummary.from_list(
            [line for line in report.stack if line.filename == "main.py"])
        error = "".join(report.format())
    finally:
        sys.stdin, sys.stdout, sys.stderr = old
    return [status, output.getvalue(), error]
`;

const loading = (async () => {
    const { loadPyodide } = await import(`${PYODIDE_URL}pyodide.mjs`);
    const python = await loadPyodide({ indexURL: PYODIDE_URL });
    python.runPython(RUNNER);
    return python.globals.get("run_player_code");
})();

loading.then(
    () => postMessage({ type: "ready" }),
    (problem) => postMessage({ type: "failed", message: String(problem) })
);

onmessage = async ({ data }) => {
    const run = await loading;
    const result = run(data.code, data.input);
    const [status, stdout, error] = result.toJs();
    result.destroy();
    postMessage({ type: "result", id: data.id, status, stdout, error });
};
