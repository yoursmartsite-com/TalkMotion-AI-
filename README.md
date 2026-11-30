# TalkMotion AI

Arabic-first web interface for creating talking-photo videos.

## Run locally

```bash
npm install
npm run dev
```

## Current status

This commit contains the responsive creator interface, local image preview, text editor, Arabic/English voice preview using browser speech synthesis, and character-style selection.

**Real video generation is not enabled yet.** Talking-head animation and lip-sync require a server-side integration with a dedicated video-generation provider and a securely stored API key. Do not put provider secrets in frontend code.
