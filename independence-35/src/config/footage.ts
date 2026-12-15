/**
 * FOOTAGE INVENTORY — every uploaded event clip, analysed with ffprobe, contact sheets and
 * per-quarter-second loudness. Originals: 464×848 H.264, 30 fps, AAC 44.1 kHz, vertical (phone).
 * Preprocessed copies in public/videos are stabilised (vidstab), Lanczos-upscaled to 1080×1974,
 * lightly denoised + sharpened, 30 fps CFR, AAC 48 kHz (tools/preprocess.sh).
 * quality: 1–5 (technical × content value for this film)
 */
import type {ClipId} from './timeline';

export type Footage = {
  file: string;
  original: string;
  duration: number; // seconds
  quality: number;
  category: string;
  description: string;
  usable: string;
  audio: string;
};

export const FOOTAGE: Record<ClipId, Footage> = {
  IMG_0377: {file: 'videos/IMG_0377.mp4', original: 'IMG_0377.mp4', duration: 4.8, quality: 5, category: 'Flag / honor guard / anthem',
    description: 'Cadet honor guard in khaki uniforms and white gloves holding the national flag; hands on hearts; students in costume behind.',
    usable: '0.0–4.7 (whole clip). Flag sun & eagle 1.5–3.5 (left third).', audio: 'Hall ambience during the anthem moment'},
  IMG_0379: {file: 'videos/IMG_0379.mp4', original: 'IMG_0379.mp4', duration: 3.57, quality: 5, category: 'Anthem — wide',
    description: 'Wide shot of the full assembly hall standing for the anthem, honor guard and flag in front, Kazakh ornaments on the wall.',
    usable: '0.0–3.5', audio: 'Anthem / hall (whisper: sung text)'},
  IMG_0392: {file: 'videos/IMG_0392.mp4', original: 'IMG_0392.mp4', duration: 4.23, quality: 4, category: 'Military march performance',
    description: 'Cadet group marches across the stage in step; audience heads in the foreground.',
    usable: '0.6–4.1; boots close-ups via crop (y≈0.7)', audio: 'Marching steps + hall'},
  IMG_0393: {file: 'videos/IMG_0393.mp4', original: 'IMG_0393.mp4', duration: 10.07, quality: 3, category: 'Military skills',
    description: 'Cadets demonstrate rifle assembly at a table on stage; event screen behind.',
    usable: '0.8–6.0 (raising/arming gestures); 6–10 repetitive', audio: 'Short spoken bursts (1.5–2.0 s, 4.75–6.0 s)'},
  IMG_0398: {file: 'videos/IMG_0398.mp4', original: 'IMG_0398.mp4', duration: 5.43, quality: 4, category: 'Speech / awards',
    description: 'A senior teacher delivers a congratulatory speech with a microphone; a student with certificate folders stands ready on the right.',
    usable: '1.9–5.3 (speech + certificates)', audio: 'Speech through PA (2.25–5.4 s)'},
  IMG_0405: {file: 'videos/IMG_0405.mp4', original: 'IMG_0405.mp4', duration: 3.6, quality: 4, category: 'Teachers',
    description: 'Three teachers on stage in front of the “Тәуелсіздік – 35” screen, one speaking.',
    usable: '0.3–3.5', audio: 'Teacher speaking'},
  IMG_0415: {file: 'videos/IMG_0415.mp4', original: 'IMG_0415.mp4', duration: 4.87, quality: 4, category: 'Children’s ensemble',
    description: 'Young girls in yellow/white costumes with bells; boys in green chapans seated with instruments.',
    usable: '0.2–4.8', audio: 'Bells / song'},
  IMG_0423: {file: 'videos/IMG_0423.mp4', original: 'IMG_0423.mp4', duration: 7.47, quality: 5, category: 'National dance',
    description: 'Two dancers in white & silver Kazakh dresses with saukele-style hats, flowing sleeves; ornament visuals on screen.',
    usable: '0.0–7.4', audio: 'Dance music'},
  IMG_0426: {file: 'videos/IMG_0426.mp4', original: 'IMG_0426.mp4', duration: 3.5, quality: 4, category: 'Solo singer',
    description: 'Boy in a blue ornamented jacket sings with a microphone; mountain landscape on screen.',
    usable: '0.0–3.4', audio: 'Singing'},
  IMG_0429: {file: 'videos/IMG_0429.mp4', original: 'IMG_0429.mp4', duration: 5.97, quality: 4, category: 'Hosts / presenters',
    description: 'Three student presenters in formal dress; boy speaks into microphone.',
    usable: '0.0–5.9', audio: 'Presenter speech (about Kazakhstan and peace)'},
  IMG_0432: {file: 'videos/IMG_0432.mp4', original: 'IMG_0432.mp4', duration: 4.5, quality: 4, category: 'Student readers',
    description: 'Girl reads with a microphone; three more students stand beside her.',
    usable: '0.0–4.4', audio: 'Recitation'},
  IMG_0434: {file: 'videos/IMG_0434.mp4', original: 'IMG_0434.mp4', duration: 7.9, quality: 4, category: 'Solo child dance',
    description: 'Girl in purple national costume and owl-feather hat performs a kneeling dance; exhibits on the table in front.',
    usable: '0.0–7.8 (arms-up peak 5.8–7.6)', audio: 'Dance music'},
  IMG_0437: {file: 'videos/IMG_0437.mp4', original: 'IMG_0437.mp4', duration: 4.7, quality: 3, category: 'Vocal ensemble',
    description: 'Three girls in pastel dresses sing on stage; wide angle, ceiling visible.',
    usable: '0.5–4.6', audio: 'Singing'},
};

export const MISSING_FOOTAGE_NOTES = [
  'No backstage/preparation footage was provided → Scene 03 uses authentic “moments before/while performing” close-ups (presenters, waiting children, readers, teachers, singer).',
  'No dedicated award-handover or certificate close-up was provided → Scene 05 uses the speech clip in which a student holds the certificate folders, plus teachers/students.',
  'No dombra performance, applause or audience-reaction close-up footage was provided → audience appears only as foreground heads (IMG_0392); applause is a procedurally generated, clearly labelled SFX.',
  'Who the speaker in IMG_0398 is (principal or another teacher) cannot be confirmed from the footage, so the film does not name her.',
];
