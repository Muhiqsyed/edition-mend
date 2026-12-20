# Edition Mend

A small offline proofing desk for bookbinders, zine makers, and short-run print rooms. Given the numbers marked on each sheet, it checks whether a single center-folded signature will read in order and tests whether a consistent face-label or position mistake explains a bad proof. The example and tool were made with AI assistance; the sample is fictional. No network, user account, uploads, or third-party dependencies.

## Try it on Windows

Double-click **dist/index.html** in File Explorer. It runs locally in an ordinary current browser. If you only have the source, install Node.js 18 or newer, open PowerShell in this folder, and run:

```powershell
npm.cmd test
npm.cmd run build
Start-Process .\dist\index.html
```

No package installation or Python dependency is required. The app uses plain HTML, JavaScript, and CSS.

## 30-second demo

1. The six-page example opens with its two sheets entered in reverse nest order and their back positions transcribed in reverse.
2. The output identifies **Recoverable**, **Swap the two back positions**, and original rows **2 → 1**.
3. Open **Show expected layout** or select **Download corrected rows**. The exported text in outer-to-inner sheet order is:

```text
-,1,2,-
6,3,4,5
```

4. Paste that text back into the input and select **Check the stack** to see **Pass**.
5. Change the last 5 to 4 and run again. The app rejects the duplicate and disables download.

## Convention and limits

Enter each sheet in the order observed in the stack. For each sheet, transcribe the left and right front slots, then the left and right back slots. Read each face independently with its top upright. Numbered pages must appear exactly once. Add any unnumbered pad positions as a hyphen. Reference sheets are ordered outermost to innermost, with top edges upright.

This is one saddle-stitch-compatible booklet signature of up to 64 pages; no stacked binding signatures, bleed, trim, PDF imposition, printer settings, or image analysis. The tool tests the consistency of entered numbers, not whether a printer physically mirrored anything. It compares eight models: reversing either face's left/right transcription, exchanging the two face labels, and their combinations. The same transformation must explain **every** row, and the original sheet contents must be intact. A failed match is not a claim about what caused the error. When a correction is possible, the download is the expected transcription, never printer-ready artwork. Always fold and read a real proof before printing the run.

## Tests

The built-in Node.js tests include a page-turn simulation of all 64 page counts, 128 transformed stacks, known layouts, malformed inputs, mixed defects and exact export.
