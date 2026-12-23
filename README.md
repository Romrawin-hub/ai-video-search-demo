# Reel Atlas · AI Video Search Demo

A fashion editor wants a clip of a shirt and sunglasses **filmed in London**. A street can look like London without proving where the camera was. This bilingual walkthrough shows how I designed a review step for that distinction.

[View the portfolio case](https://romrawin-chumnum-portfolio.azure-ape-6137.chatgpt.site/?lang=en&case=video-search) · [Romrawin Chumnum](https://github.com/Romrawin-hub)

![A sample London brief with eight candidates and one exact match](preview.jpg)

## Try it

Open `index.html` directly in a browser. Switch between Thai and English in the header. The 32-second walkthrough has four chapters. You can also choose a brief, open any result, inspect a timestamp and save a shortlist in the current tab.

| Example | What to inspect |
| --- | --- |
| Text | Compare Soho in ivory with Gallery walk. The second clip lacks a confirmed city. |
| Reference | Look at the visual cues used for a summer outfit. |
| Both | Keep the blazer as a reference and check the city separately. |

A candidate can match a look and still need review. The first example has eight candidates, including one exact match, one that needs evidence and six partial matches. A missing view count appears as a dash. Zero is a recorded value.

## Scope

I built this standalone front end to explain the decisions behind a video search interface. The three examples, scores and rankings are scripted. All 12 clips are silent illustrations. The demo runs locally without authentication, network requests, live platform search or a model backend. Reloading the page clears the shortlist.

## Files and checks

- `studio.js` holds the example briefs, clip annotations, evidence panel and playback state.
- `index.html` and `studio.css` define the interface and responsive layouts.
- `clips/` contains a JPG thumbnail and MP4 for each example clip.
- Run `node verify.mjs` with Node.js 18 or later for an offline asset and example consistency check. Node is optional for viewing the demo.

สำหรับผู้ชมภาษาไทย เปิดไฟล์ `index.html` แล้วเลือกโจทย์จากข้อความ คลิปอ้างอิง หรือทั้งสองอย่าง ลองเทียบคลิปที่ยืนยันสถานที่ได้กับคลิปที่ต้องตรวจเพิ่ม ข้อมูลและคะแนนทั้งหมดเป็นตัวอย่างสมมติ

