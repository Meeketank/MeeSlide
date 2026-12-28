# MeeSlide

Free presentation maker in the browser and on phones. Animated illustrations, moving backgrounds, 22 transitions, PowerPoint and Google Slides import and export, automatic Google Drive saving while signed in, in an app-only file type (`.meeslide`).

Also in the editor: a speaker window with notes, timer and the next slide; voice and timing recording; sound, video and screen recordings on slides; export to video, PDF, handouts, pictures and a one-file web page; charts that stay editable in PowerPoint; comments, sections, diagrams, drawing, and earlier versions kept on the device.

Limits: video export runs in real time and turns animations into fades. Sound and video files can be up to 80 MB each. The video format (MP4 or WebM) is whatever the browser can record.

    npm ci
    npm run dev      # editor
    npm run build    # tsc, player bundle, app bundle
    npx vitest run   # unit tests

Contact: meeslide@meeket.in

After adding or changing templates, run `scripts/template-pictures.mjs` to refresh the gallery pictures in `public/tpl` (how is written at the top of the file).
