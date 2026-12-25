import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('png');   // без JPEG-потерь на промежуточных кадрах
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setCrf(16);
Config.setOverwriteOutput(true);
