# Pyrefly

Pyrefly is a visual novel that teaches Python. You follow Asep and his robot cat Meowton through a world hit by the Py virus, and every fight is won by writing Python code that passes the test cases.

We made it as a university team project in 2023. It has 6 chapters, 19 coding battles, and can be played in English and Indonesian.

![Story scene with Asep and Iris in the lab](docs/story.webp)

![Coding battle with the Python editor and Meowton](docs/battle.webp)

![Story and battle screens on a phone](docs/phone.webp)

## How to play

1. Press **Start**, then **Play**, and pick a chapter. The language and volume are in **Settings**.
2. Read the story with **Next**, the Space key, or a click on the text box. **Quit** takes you back to the chapter list.
3. In a battle, read the question and the example, then write your code in the editor.
4. **Run** (or Ctrl + Enter) runs your code with the text in the **Input** box and shows what it prints in the console. **Hint** asks Meowton for help.
5. **Submit** checks your code against every test case. A failed test shows its input, the expected output and your output. When all tests pass, press **Continue** to go on with the story.

## Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```
npm install
npm start
```

The game opens at http://localhost:3000. There are no API keys or environment variables to set up. You need an internet connection, because Python and the code editor are downloaded from a CDN.

To make a production build, run `npm run build`. The result is a static site in the `build` folder.

## How it works

- **Story:** the whole script is in `src/data/story.json`. Each step lists what changes: the background, a character, the text, the music, or the start of a battle. `src/Game.js` plays the steps in order and loads the next images while you read.
- **Battles:** the questions, hints and test cases are in `src/data/battledata.json`.
- **Running Python:** code runs in the browser with [Pyodide](https://pyodide.org), in a background worker (`public/pythonWorker.js`). Code that runs longer than 5 seconds is stopped, so an endless loop does not freeze the game.
- **Editor:** [Monaco Editor](https://microsoft.github.io/monaco-editor/) on computers, and a simple text box on phones and tablets, which Monaco does not support.

Built with React (Create React App).

## Changes since 2023

- Python runs in the browser instead of through the Judge0 API
- The layout works on phones, tablets and computers
- Smaller images and music, about 16 MB instead of 60 MB
- New look for every screen, and a clearer battle screen: Run and Submit buttons, an example for every question, and a result for every test case
- Python errors are shown in the battle screen
- Fixed characters that did not appear and battle questions that did not match their answers

## Team

- [Nathan](https://github.com/NathanJackyLee)
- Devan
- Devin
- [meowton27](https://github.com/meowton27)

The original repository is [NathanJackyLee/Pyrefly](https://github.com/NathanJackyLee/Pyrefly).

## Art and music

The art and music were found online through Google in 2023, and we did not write down the original creators. All rights belong to them. If something here is yours and you want credit or want it removed, please open an issue.
