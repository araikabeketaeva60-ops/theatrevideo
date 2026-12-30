import {Config} from '@remotion/cli/config';
Config.setBrowserExecutable(process.env.CHROME_BIN ?? null);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(96);
Config.setChromiumOpenGlRenderer('swangle');
