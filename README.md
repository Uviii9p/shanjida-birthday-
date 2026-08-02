# 🎂 Luxury Birthday Surprise Website

A 100% premium, cinematic interactive 3D website built for your female best friend's birthday surprise!

## 🌟 Features Included

- **Landing Screen**: Black screen -> small beating heart -> camera zoom -> particle explosion -> typing title "🎉 Happy Birthday Bestie 💖" -> dynamic glowing subtitle.
- **Three.js 3D Background**: Floating extruded 3D hearts, additive sparkle particle dust, phong lighting, and parallax camera tracking.
- **Web Audio API Synthesizer**: Zero external audio files required! Synthesizes ambient piano chord progressions (Am-F-C-G), mood phase shifts (ambient -> emotional -> climax), and 8 distinct sound effects (heartbeat, blowout, paper rustle, sparkles, chime, whoosh, fireworks, pop).
- **Slide 1 — 3D Birthday Cake**: Interactive candles, tap to blow out, blowout sound, screen shake, confetti explosion, balloons, fireworks, and background music shift.
- **Slide 2 — Our Beautiful Friendship**: Animated timeline connecting track, staggered card entrance, memory nodes.
- **Slide 3 — Photo Gallery**: Floating Polaroid style photo frames with tilt on hover and cinematic popup modal with glass backdrop blur.
- **Slide 4 — Special Birthday Letter**: 3D envelope flap unfold animation, paper texture, golden ornate border, and line-by-line ink writing reveal.
- **Slide 5 — Reasons Why You're Amazing**: 6 interactive 3D flip cards with front and back messages.
- **Slide 6 — Birthday Wishes**: Interactive fireflies floating canvas background with line-by-line typography fade in.
- **Slide 7 — Final Celebration**: Pulsing 3D heart, final message, grand climax fireworks, balloons, sparkles, continuous fireworks, and infinite looping celebration.
- **Extra Premium Features**:
  - 5-tap heart Easter egg (tap the landing heart 5 times to trigger a secret burst!)
  - Dynamic performance auto-tuning (high / medium / low particle density adaptation)
  - Fullscreen toggle & floating music mute button
  - Touch swipe navigation + keyboard arrow controls
  - Save/restore current slide via `localStorage`

## 🚀 How to Run Locally

Simply open `index.html` in any web browser (Chrome, Edge, Firefox, Safari)!
No build steps or Node.js server required — everything runs directly in the browser with CDN libraries.

## ✏️ Customization Guide

1. **Changing Text & Messages**:
   - Open `index.html` and edit any text inside the slide sections.
2. **Replacing Photos (Slide 3)**:
   - Save your photos into an `assets/photos/` folder (e.g. `photo1.jpg`, `photo2.jpg`).
   - In `index.html`, inside `<div class="polaroid-img">`, replace the placeholder icons with `<img>` tags pointing to your photo files.
3. **Customizing the Letter (Slide 4)**:
   - Edit the paragraph lines inside `<div class="letter-body">` in `index.html`.
