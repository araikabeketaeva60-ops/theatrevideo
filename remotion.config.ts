import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(97);
Config.setCodec('h264');
Config.setColorSpace('bt709');
Config.setCrf(10);
Config.setOverwriteOutput(true);
